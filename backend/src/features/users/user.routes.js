import express from "express";
import { requireUser } from "../../middleware/auth.js";
import { signInLimit } from "../../middleware/rateLimits.js";
import { getProfile, register, signIn, updateProfile } from "./user.controller.js";

export const userRoutes = express.Router();

userRoutes.post("/register", signInLimit, register);
userRoutes.post("/login", signInLimit, signIn);
userRoutes.route("/profile").all(requireUser).get(getProfile).put(signInLimit, updateProfile);
