import mongoose from "mongoose";

export const connectDatabase = (uri) =>
  mongoose.connect(uri, { family: 4, serverSelectionTimeoutMS: 10_000 });
