import type { RequestHandler } from "express";
import { verifyAccessToken } from "../auth/tokens.ts";

export const requireAuth: RequestHandler = (req, res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  const userId = scheme === "Bearer" && token ? verifyAccessToken(token) : null;

  if (userId === null) {
    res.status(401).json({ message: "You must be logged in." });
    return;
  }

  res.locals.userId = userId;
  next();
};