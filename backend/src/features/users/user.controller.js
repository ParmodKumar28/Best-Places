import * as users from "./user.service.js";
import { profileInput, registerInput, signInInput } from "./user.validation.js";

export const register = async (req, res) => {
  const user = await users.register(registerInput.parse(req.body));
  res.status(201).json(users.toSession(user));
};

export const signIn = async (req, res) => {
  const user = await users.signIn(signInInput.parse(req.body));
  res.json(users.toSession(user));
};

export const getProfile = (req, res) => {
  res.json({ user: req.user });
};

export const updateProfile = async (req, res) => {
  const user = await users.updateProfile(req.user._id, profileInput.parse(req.body));
  res.json(users.toSession(user));
};
