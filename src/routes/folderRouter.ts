import { Router } from "express";

import * as folder from "../controllers/folderController.ts";

const folderRouter = Router();

folderRouter.get("/:folderId", folder.showFolderPage);

export default folderRouter;
