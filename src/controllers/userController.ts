import passport from "passport";
import type { NextFunction, Request, Response } from "express";
import { body, validationResult } from "express-validator";

import prisma from "../prisma.ts";

export async function getLoginForm(req: Request, res: Response) {
  res.render("loginForm", { message: req.session.messages?.slice(-1) });
}

export async function getRegistrationForm(_req: Request, res: Response) {
  res.render("registrationForm", { errors: [] });
}

export const authenticateUser = passport.authenticate("local", {
  successRedirect: "/",
  failureRedirect: "/user/login",
  failureMessage: true,
});

async function usernameIsUnique(username: string) {
  const user = await prisma.user.findUnique({ where: { username } });
  if (user) {
    return Promise.reject();
  }
}

async function emailIsUnique(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    return Promise.reject();
  }
}

export const registrationInputValidators = [
  body("firstName")
    .notEmpty()
    .withMessage("Missing required field 'First Name'"),
  body("username")
    .notEmpty()
    .withMessage("Missing required field 'username'")
    .custom((username) => /[A-z0-9@_#]+/.test(username))
    .withMessage("Username may only include alphanumeric letters or @, _, #")
    .custom(usernameIsUnique)
    .withMessage("Username already exists"),
  body("email")
    .notEmpty()
    .withMessage("Missing required field 'email'")
    .custom(emailIsUnique)
    .withMessage("Email already exists"),
  body("password")
    .custom((password) => (password as string).length >= 4)
    .withMessage("Password must be atleast 4 characters")
    .custom((value, { req }) => value === req.body.confirmPassword)
    .withMessage("Passwords do not match"),
];

export async function registerUser(req: Request, res: Response) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    res.render("registrationForm", { errors: result.array() });
  } else {
    await prisma.user.create({
      data: {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        username: req.body.username,
        email: req.body.email,
        password: req.body.password,
      },
    });
    res.redirect("/");
  }
}

export async function logoutUser(
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) {
  if (req.user !== Number(req.params.userId)) {
    return next(new Error("Action not allowed for this user"));
  }
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
}

async function getUserFolders(userId: number) {
  const users = await prisma.user.findUnique({
    where: { id: userId },
    select: { folders: true },
  });
  return users?.folders ?? [];
}

export async function showUserPage(
  req: Request<{ userId: string }>,
  res: Response,
  next: NextFunction,
) {
  try {
    const userId = Number(req.params.userId);
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      const { username, firstName, lastName } = user;
      const folders = await getUserFolders(userId);
      const userOwnsPage = req.user === userId;
      res.render("userPage", {
        userOwnsPage,
        userId,
        username,
        firstName,
        lastName,
        folders,
      });
    } else {
      return next(new Error("Invalid User"));
    }
  } catch (err) {
    return next(err);
  }
}

async function folderNameIsUnique(name: string) {
  const folder = await prisma.folder.findUnique({ where: { name } });
  if (folder) {
    return Promise.reject();
  }
}

export const newUserFolderValidators = [
  body("newFolderName")
    .custom((name) => name.length >= 4)
    .withMessage("Folder name must have atleast 4 letters")
    .custom(folderNameIsUnique)
    .withMessage("Folder name already in use"),
];

export async function addNewUserFolder(
  req: Request<{ userId: string }>,
  res: Response,
) {
  const userId = Number(req.params.userId);
  const results = validationResult(req);
  if (results.isEmpty()) {
    await prisma.folder.create({
      data: {
        name: req.body.newFolderName,
        ownerId: userId,
      },
    });
  }
  res.redirect(`/user/${userId}/`);
}
