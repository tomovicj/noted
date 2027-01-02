import { rateLimit } from "express-rate-limit";
import { logEvent } from "../audit/audit.repository.ts";

// 5 failed attempts per IP address in 15 minutes.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true, // Only failed attempts count.
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (req, res) => {
    logEvent("login_blocked", req.ip, null);
    res.status(429).json({ message: "Too many login attempts. Try again in 15 minutes." });
  }
});