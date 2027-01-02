import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.ts";
import {
  createNote,
  deleteNote,
  getNote,
  getNotes,
  updateNote,
} from "./notes.repository.ts";
import { noteIdRules, noteRules } from "./notes.validators.ts";
import { validate } from "../middleware/validate.ts";
import { logEvent } from "../audit/audit.repository.ts";

const router = Router();

// Every route below needs a valid access token.
router.use(requireAuth);

router.get("/", (_req, res) => {
  res.json(getNotes(res.locals.userId));
});

router.post("/", ...noteRules, validate, (req, res) => {
  const { title, text } = req.body;
  res.status(201).json(createNote(res.locals.userId, title, text));
});

router.get<{ id: string }>("/:id", ...noteIdRules, validate, (req, res) => {
  const note = getNote(req.params.id, res.locals.userId);
  if (!note) {
    res.status(404).json({ message: "Note not found." });
    return;
  }
  res.json(note);
});

router.put<{ id: string }>(
  "/:id",
  ...noteIdRules,
  ...noteRules,
  validate,
  (req, res) => {
    const { title, text } = req.body;
    const note = updateNote(req.params.id, res.locals.userId, title, text);
    if (!note) {
      res.status(404).json({ message: "Note not found." });
      return;
    }
    logEvent("note_updated", req.ip, res.locals.userId);
    res.json(note);
  },
);

router.delete<{ id: string }>("/:id", ...noteIdRules, validate, (req, res) => {
  const deleted = deleteNote(req.params.id, res.locals.userId);
  if (!deleted) {
    res.status(404).json({ message: "Note not found." });
    return;
  }
  logEvent("note_deleted", req.ip, res.locals.userId);
  res.status(204).end();
});

export default router;
