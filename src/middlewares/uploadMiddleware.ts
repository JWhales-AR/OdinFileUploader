import "dotenv/config";
import multer from "multer";

import { getStorageDir, useMemoryStorage } from "../storageConfig.ts";

const storage = useMemoryStorage()
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: getStorageDir(),
      filename: (_req, file, cb) => {
        let safeBaseName = file.originalname.toLowerCase();
        safeBaseName = safeBaseName.replaceAll(/[-\s]+/g, "_");
        return cb(null, `${Date.now()}_${safeBaseName}`);
      },
    });

const uploadMiddleware = multer({ storage });

export default uploadMiddleware;
