import { readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(path.resolve(import.meta.dirname, "../../notes.db"));
db.exec(readFileSync(path.join(import.meta.dirname, "schema.sql"), "utf8"));

export default db;