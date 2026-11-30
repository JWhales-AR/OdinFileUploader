import type { Request, Response } from "express";

export async function showOnSartPage(req: Request, res: Response) {
  if (req.user) {
    res.redirect(`/user/${req.user}`);
  } else {
    res.redirect("/user/login");
  }
}
