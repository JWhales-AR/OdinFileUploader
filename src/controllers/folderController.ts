import type { NextFunction, Request, Response } from "express";

import prisma from "../prisma.ts";
import type { File } from "../../generated/prisma/index.d.ts";

async function getFilesinFolder(folderId: number) {
  const folder = await prisma.folder.findUnique({
    where: { id: folderId },
    select: { files: true },
  });
  return folder?.files ?? [];
}

function formatAsFilePath(file: File) {
  return `/uploads/${file.storedName}`;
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

export async function addNewFile(
  req: Request<{ folderId: string }>,
  res: Response,
) {
  const folderId = Number(req.params.folderId);
  const file = req.file;
  if (file) {
    await prisma.file.create({
      data: {
        name: file.originalname,
        storedName: file.filename,
        folderId,
      },
    });
  }
  res.redirect(`/folder/${req.params.folderId}`);
}
