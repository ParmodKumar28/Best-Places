import rateLimit from "express-rate-limit";

const createLimit = (minutes, limit, error) =>
  rateLimit({
    windowMs: minutes * 60_000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error },
  });

// City pages call free public services, so no single visitor should overuse them
export const searchLimit = createLimit(1, 120, "Too many searches. Please wait a minute.");
export const signInLimit = createLimit(15, 30, "Too many tries. Please wait a few minutes.");
export const writeLimit = createLimit(15, 80, "That is a lot of changes. Please wait a few minutes.");
