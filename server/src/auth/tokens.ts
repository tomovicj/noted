import jwt from "jsonwebtoken";
import config from "../config.ts";
import { createHash, randomBytes } from "node:crypto";

const ACCESS_TOKEN_TTL = "15m";

export function createAccessToken(userId: number): string {
  return jwt.sign({}, config.jwtSecret, {
    algorithm: "HS256",
    subject: String(userId),
    expiresIn: ACCESS_TOKEN_TTL,
  });
}

// Returns the user id, or null if the token is invalid or expired.
export function verifyAccessToken(token: string): number | null {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
    const userId = Number(payload.sub);
    return Number.isInteger(userId) ? userId : null;
  } catch {
    return null;
  }
}

export function createRefreshToken(): string {
  return randomBytes(32).toString("base64url");
}

// Only the hash is stored, so a leaked database doesn't leak usable tokens.
export function hashRefreshToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}