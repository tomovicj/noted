import db from "../db/database.ts";

export type RefreshToken = {
  id: number;
  user_id: number;
  family_id: string;
  token_hash: string;
  expires_at: number;
  used_at: number | null;
};

const insertToken = db.prepare(
  "INSERT INTO refresh_tokens (user_id, family_id, token_hash, expires_at) VALUES (?, ?, ?, ?)",
);
const selectByHash = db.prepare("SELECT * FROM refresh_tokens WHERE token_hash = ?");
const updateUsedAt = db.prepare("UPDATE refresh_tokens SET used_at = ? WHERE id = ?");
const deleteByFamily = db.prepare("DELETE FROM refresh_tokens WHERE family_id = ?");
const deleteByUser = db.prepare("DELETE FROM refresh_tokens WHERE user_id = ?");

export function saveRefreshToken(
  userId: number,
  familyId: string,
  tokenHash: string,
  expiresAt: number,
): void {
  insertToken.run(userId, familyId, tokenHash, expiresAt);
}

export function getRefreshTokenByHash(tokenHash: string): RefreshToken | undefined {
  return selectByHash.get(tokenHash) as RefreshToken | undefined;
}

export function markRefreshTokenUsed(id: number): void {
  updateUsedAt.run(Date.now(), id);
}

export function deleteTokenFamily(familyId: string): void {
  deleteByFamily.run(familyId);
}

export function deleteUserTokens(userId: number): void {
  deleteByUser.run(userId);
}