import db from "../db/database.ts";

export type User = {
  id: number;
  email: string;
  password_hash: string;
  created_at: string;
  failed_logins: number;
  locked_until: number;
};

const insertUser = db.prepare(
  "INSERT INTO users (email, password_hash) VALUES (?, ?) ON CONFLICT (email) DO NOTHING",
);

const selectUserByEmail = db.prepare("SELECT * FROM users WHERE email = ?");

const updateLoginState = db.prepare(
  "UPDATE users SET failed_logins = ?, locked_until = ? WHERE id = ?",
);

// Returns false if an account with this email already exists.
export function createUser(email: string, passwordHash: string): boolean {
  return insertUser.run(email, passwordHash).changes === 1;
}

export function getUserByEmail(email: string): User | undefined {
  return selectUserByEmail.get(email) as User | undefined;
}

export function setLoginState(id: number, failedLogins: number, lockedUntil: number): void {
  updateLoginState.run(failedLogins, lockedUntil, id);
}