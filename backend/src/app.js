import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import { apiRouter } from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { appConfig } from "./config/env.js";

const DEV_ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];

const allowedOrigins = new Set(
  appConfig.isProduction ? appConfig.corsOrigins : [...appConfig.corsOrigins, ...DEV_ORIGINS],
);

export const createApp = () => {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      // Requests without an Origin (curl, server-to-server) are allowed;
      // browsers always send one, so they must be on the list.
      origin: (origin, callback) => callback(null, !origin || allowedOrigins.has(origin)),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());
  if (!appConfig.isTest) {
    app.use(morgan(appConfig.isProduction ? "combined" : "dev"));
  }

  app.get("/health", (_req, res) => {
    const database = mongoose.connection.readyState === 1 ? "up" : "down";
    res.status(database === "up" ? 200 : 503).json({ status: "ok", database });
  });

  app.use("/api", apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
