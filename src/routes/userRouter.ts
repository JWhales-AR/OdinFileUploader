import { Router } from "express";

import * as user from "../controllers/userController.ts";
import bcryptMiddleware from "../middlewares/bcryptMiddleware.ts";

const userRouter = Router();

userRouter.get("/login", user.getLoginForm);
userRouter.post("/login", user.authenticateUser);

userRouter.get("/register", user.getRegistrationForm);
userRouter.post(
  "/register",
  user.registrationInputValidators,
  bcryptMiddleware,
  user.registerUser,
);

userRouter.get("/:userId", user.showUserPage);
userRouter.get("/:userId/logout", user.logoutUser);
userRouter.post(
  "/:userId/folders",
  user.newUserFolderValidators,
  user.addNewUserFolder,
);

export default userRouter;
