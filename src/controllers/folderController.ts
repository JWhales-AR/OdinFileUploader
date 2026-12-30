import type { NextFunction, Request, Response, Express } from "express";
import { v2 as cloudinary } from "cloudinary";

import prisma from "../prisma.ts";
import type { File } from "../../generated/prisma/index.d.ts";
import {
  getStorageProvider,
  getStorageDir,
  LOCAL_DIR_STATIC,
} from "../storageConfig.ts";

async function getFilesinFolder(folderId: number) {
  const folder = await prisma.folder.findUnique({
    where: { id: folderId },
    select: { files: true },
  });
  return folder?.files ?? [];
}

function formatAsFilePath(file: File) {
  switch (getStorageProvider()) {
    case "local":
      return `/${LOCAL_DIR_STATIC}/${file.storedName}`;
    case "cloudinary":
      return `${file.storedName}`;
  }
}

export async function showFolderPage(
  req: Request<{ folderId: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const folderId = Number(req.params.folderId);
    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
      select: { owner: true, name: true },
    });
    if (folder) {
      const ownerId = folder.owner.id;
      const userOwnsPage = req.user === ownerId;
      const ownerUsername = folder.owner.username;
      const files = await getFilesinFolder(folderId);
      res.render("folderPage", {
        folderId,
        folderName: folder.name,
        userId: ownerId,
        ownerUsername,
        userOwnsPage,
        files,
        formatAsFilePath,
      });
    } else {
      return next(new Error("Folder Does Not Exist"));
    }
  } catch (err) {
    next(err);
  }
}

function getImageUri(file: Express.Multer.File): string {
  const base64EncodedImage = Buffer.from(file.buffer).toString("base64");
  return `data:${file.mimetype};base64,${base64EncodedImage}`;
}

async function getCloudinaryImageUrl(req: Request) {
  if (!req.file) throw new Error("No file uploaded");
  const dataUri = getImageUri(req.file);
  let fileName = req.file.originalname.toLowerCase();
  fileName = fileName.replace(/\.[^/.]+$/, "");
  fileName = fileName.replaceAll(/[-\s]+/g, "_");
  const result = await cloudinary.uploader.upload(dataUri, {
    public_id: `${Date.now()}_${fileName}`,
    folder: getStorageDir(),
  });
  return result.secure_url;
}

export async function addNewFile(
  req: Request<{ folderId: string }>,
  res: Response,
) {
  if (req.file) {
    const folderId = Number(req.params.folderId);
    const isCloudinary = getStorageProvider() === "cloudinary";
    try {
      await prisma.file.create({
        data: {
          name: req.file.originalname,
          storedName: isCloudinary
            ? await getCloudinaryImageUrl(req)
            : req.file.filename,
          folderId,
        },
      });
    } catch (err) {
      console.error(err);
    }
  } else {
    return res.status(400).json({ message: "No file uploaded" });
  }
  res.redirect(`/folder/${req.params.folderId}`);
}
