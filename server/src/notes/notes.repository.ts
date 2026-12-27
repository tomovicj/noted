import db from "../db/database.ts";
import { randomUUID } from "node:crypto";

export type Note = {
  id: string;
  title: string;
  text: string;
  created_at: string;
  updated_at: string;
};

const insertNote = db.prepare(`
  INSERT INTO notes (id, user_id, title, text) VALUES (?, ?, ?, ?)
  RETURNING id, title, text, created_at, updated_at
`);

const selectNotes = db.prepare(
  "SELECT id, title, text, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC, rowid DESC",
);

const selectNote = db.prepare(
  "SELECT id, title, text, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?",
);

const updateNoteById = db.prepare(`
  UPDATE notes SET title = ?, text = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  WHERE id = ? AND user_id = ?
  RETURNING id, title, text, created_at, updated_at
`);

const deleteNoteById = db.prepare(
  "DELETE FROM notes WHERE id = ? AND user_id = ?",
);

export function createNote(userId: number, title: string, text: string): Note {
  return insertNote.get(randomUUID(), userId, title, text) as Note;
}

export function getNotes(userId: number): Note[] {
  return selectNotes.all(userId) as Note[];
}

export function getNote(id: string, userId: number): Note | undefined {
  return selectNote.get(id, userId) as Note | undefined;
}

export function updateNote(
  id: string,
  userId: number,
  title: string,
  text: string,
): Note | undefined {
  return updateNoteById.get(title, text, id, userId) as Note | undefined;
}

export function deleteNote(id: string, userId: number): boolean {
  return deleteNoteById.run(id, userId).changes === 1;
}
