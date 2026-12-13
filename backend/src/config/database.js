import mongoose from "mongoose";
import { appConfig } from "./env.js";

export const connectDatabase = async (uri = appConfig.mongoUri) => {
  if (!uri) throw new Error("MONGO_URI is required");
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);
  return mongoose.connection;
};
