import bcrypt from "bcrypt";
import { createUser, getUserByEmail, setLoginState } from "./users.repository.ts";
import { createAccessToken, createRefreshToken, hashRefreshToken } from "./tokens.ts";
import { deleteTokenFamily, deleteUserTokens, getRefreshTokenByHash, markRefreshTokenUsed, saveRefreshToken } from "./refreshTokens.repository.ts";
import { randomUUID } from "node:crypto";

const BCRYPT_ROUNDS = 12;
export const REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

export type Tokens = { accessToken: string; refreshToken: string };

function issueTokens(userId: number, familyId: string): Tokens {
  const refreshToken = createRefreshToken();
  const expiresAt = Date.now() + REFRESH_TOKEN_TTL_MS;
  saveRefreshToken(userId, familyId, hashRefreshToken(refreshToken), expiresAt);

  const accessToken = createAccessToken(userId);

  return { accessToken, refreshToken };
}

export async function register(email: string, password: string): Promise<boolean> {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  return createUser(email, passwordHash);
}

export async function login(email: string, password: string): Promise<Tokens | null> {
  const user = getUserByEmail(email);

  if (!user || user.locked_until > Date.now()) {
    return null;
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    const failedLogins = user.failed_logins + 1;
    if (failedLogins >= MAX_FAILED_LOGINS) {
      setLoginState(user.id, 0, Date.now() + LOCKOUT_MS);
    } else {
      setLoginState(user.id, failedLogins, 0);
    }
    return null;
  }

  setLoginState(user.id, 0, 0);
  return issueTokens(user.id, randomUUID());
}

// Swaps a refresh token for new tokens, or returns null if it isn't valid.
export function refresh(refreshToken: string): Tokens | null {
  const stored = getRefreshTokenByHash(hashRefreshToken(refreshToken));
  if (!stored) {
    return null;
  }

  // A used token came back, so it may be stolen. End all of the user's sessions.
  if (stored.used_at !== null) {
    deleteUserTokens(stored.user_id);
    return null;
  }

  if (stored.expires_at <= Date.now()) {
    return null;
  }

  markRefreshTokenUsed(stored.id);
  return issueTokens(stored.user_id, stored.family_id);
}

export function logout(refreshToken: string): void {
  const stored = getRefreshTokenByHash(hashRefreshToken(refreshToken));
  if (stored) {
    deleteTokenFamily(stored.family_id);
  }
}