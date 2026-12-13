import mongoose from "mongoose";
import { appConfig } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import { createApp } from "./app.js";

const start = async () => {
  await connectDatabase();
  const server = createApp().listen(appConfig.port, () => {
    console.log(`API listening on http://localhost:${appConfig.port}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

start().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
