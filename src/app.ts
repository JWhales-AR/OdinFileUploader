import "dotenv/config";
import express from "express";
import path from "node:path";
import livereload from "livereload";
import connectLiveReload from "connect-livereload";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import type { NextFunction, Request, Response } from "express";

import sessionConfig from "./expressSessionConfig.ts";
import indexRouter from "./routes/indexRouter.ts";
import userRouter from "./routes/userRouter.ts";
import folderRouter from "./routes/folderRouter.ts";
import { localStrategyOptions } from "./passportConfig.ts";

const liveReloadServer = livereload.createServer();
liveReloadServer.server.once("connection", () => {
  setTimeout(() => {
    liveReloadServer.refresh("/");
  }, 100);
});

const PORT = process.env.PORT ?? 8080;
const __dirname = import.meta.dirname;
const assetsPath = path.join(__dirname, "public");

const app = express();

app.use(connectLiveReload());

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");
app.use(express.static(assetsPath));

app.use(session(sessionConfig));
app.use(passport.session());
passport.use(new LocalStrategy(localStrategyOptions));
passport.serializeUser((userId, done) => {
  done(null, userId);
});
passport.deserializeUser(async (userId: number, done) => {
  try {
    done(null, userId);
  } catch (err) {
    done(err);
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/", indexRouter);
app.use("/user", userRouter);
app.use("/folder", folderRouter);

app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
  if (res.headersSent) {
    return next(err);
  }
  res.status(402).send(err.message);
});

app.listen(PORT, (error) => {
  if (error) {
    console.log("Error occurred while starting Express");
    console.log(error);
  }
  console.log(`Express listening on port ${PORT}`);
});
