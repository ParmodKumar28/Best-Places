import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../features/users/user.model.js";
import { AppError } from "../utils/AppError.js";

const readToken = (token) => {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError(401, "Please sign in again");
  }
};

export const requireUser = async (req, res, next) => {
  const token = req.header("auth-token");
  if (!token) throw new AppError(401, "Please sign in first");
  req.user = await User.findById(readToken(token).id).select("-password");
  if (!req.user) throw new AppError(401, "Please sign in again");
  next();
};
