import { rateLimit } from "express-rate-limit";

// Limits repeated login attempts to protect user accounts.
export const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 5,
  message: {
    error: "Too many login attempts. Please try again in 15 minutes.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

// Limits repeated registration attempts to prevent abuse.
export const registerRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.AUTH_RATE_LIMIT) || 5,
  message: {
    error: "Too many registration attempts. Please try again in 15 minutes.",
  },
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
