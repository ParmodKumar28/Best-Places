import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";
import { User } from "./user.model.js";

export const toSession = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  profile: user.profile,
  isAdmin: user.isAdmin,
  token: jwt.sign({ id: user._id }, env.jwtSecret, { expiresIn: "30d" }),
});

// Accounts from 2024 may have capitals in the email, so try it both ways
const findByEmail = async (email) =>
  (await User.findOne({ email })) || User.findOne({ email: email.toLowerCase() });

const assertNameFree = async (username) => {
  if (await User.exists({ username })) throw new AppError(400, "That name is taken. Try another.");
};

export const register = async ({ username, email, password }) => {
  if (await findByEmail(email)) throw new AppError(400, "That email already has an account");
  await assertNameFree(username);
  return User.create({ username, email, password });
};

export const signIn = async ({ email, password }) => {
  const user = await findByEmail(email);
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError(400, "That email and password do not match");
  }
  return user;
};

export const updateProfile = async (userId, { username, password }) => {
  const user = await User.findById(userId);
  if (username && username !== user.username) {
    await assertNameFree(username);
    user.username = username;
  }
  if (password) user.password = password; // hashed by the model when saved
  return user.save();
};
