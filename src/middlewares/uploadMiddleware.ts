import "dotenv/config";
import multer from "multer";

import { getStorageDir, useMemoryStorage } from "../storageConfig.ts";

const storage = useMemoryStorage()
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: getStorageDir(),
      filename: (_req, file, cb) => {
        const safeBaseName = file.originalname.toLowerCase();
        safeBaseName.replaceAll(/[-\s]+/g, "_");
        return cb(null, `${Date.now()}_${file.originalname}`);
      },
    });

const uploadMiddleware = multer({ storage });

export default uploadMiddleware;
