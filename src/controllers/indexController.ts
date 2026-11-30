import type { Request, Response } from "express";
import type { User } from "../../generated/prisma";

export async function showOnSartPage(req: Request, res: Response) {
  if (req.user) {
    res.redirect(`/user/${(req.user as User).id}`);
  } else {
    res.redirect("/user/login");
  }
}
