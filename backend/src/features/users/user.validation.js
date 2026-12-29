import { z } from "zod";

const username = z
  .string("Enter your name")
  .trim()
  .min(1, "Enter your name")
  .max(40, "Use a name of up to 40 characters");

const newPassword = z
  .string("Choose a password")
  .min(8, "Use at least 8 characters for the password")
  .max(72, "Use a password of up to 72 characters"); // bcrypt ignores anything longer

export const registerInput = z.object({
  username,
  email: z.string("Enter your email").trim().toLowerCase().pipe(z.email("That email does not look right")),
  password: newPassword,
});

export const signInInput = z.object({
  email: z.string("Enter your email").trim().min(1, "Enter your email"),
  password: z.string("Enter your password").min(1, "Enter your password"),
});

export const profileInput = z.object({ username: username.optional(), password: newPassword.optional() });
