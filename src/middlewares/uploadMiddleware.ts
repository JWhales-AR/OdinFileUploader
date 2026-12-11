import "dotenv/config";
import multer from "multer";

export function getMulterStorageDir(): string {
  const provider = process.env.MULTER_STORAGE_PROVIDER ?? "local";
  switch (provider) {
    case "local":
      return process.env.MULTER_LOCAL_DIR ?? "src/public/uploads";
    default:
      return "src/public/uploads";
  }
}

const storage = multer.diskStorage({
  destination: getMulterStorageDir(),
  filename: (_req, file, cb) => {
    const safeBaseName = file.originalname.toLowerCase();
    safeBaseName.replaceAll(/[-\s]+/g, "_");
    return cb(null, `${Date.now()}_${file.originalname}`);
  },
});

const uploadMiddleware = multer({ storage });

export default uploadMiddleware;
