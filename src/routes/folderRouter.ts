import { Router } from "express";

import * as folder from "../controllers/folderController.ts";
import uploadMiddleware from "../middlewares/uploadMiddleware.ts";

const folderRouter = Router();

folderRouter.get("/:folderId", folder.showFolderPage);
folderRouter.post(
  "/:folderId",
  uploadMiddleware.single("newUpload"),
  folder.addNewFile,
);

export default folderRouter;
