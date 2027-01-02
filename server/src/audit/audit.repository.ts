import db from "../db/database.ts";

export type AuditEvent =
  | "login_success"
  | "login_failed"
  | "login_blocked"
  | "logout"
  | "token_reuse"
  | "note_updated"
  | "note_deleted"
  | "access_denied";

const insertEvent = db.prepare("INSERT INTO audit_log (event, ip, user_id) VALUES (?, ?, ?)");

export function logEvent(event: AuditEvent, ip: string | undefined, userId: number | null): void {
  insertEvent.run(event, ip ?? null, userId);
}
