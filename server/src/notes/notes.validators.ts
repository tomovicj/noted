import { body, param } from "express-validator";

export const noteIdRules = [param("id", "Invalid note ID.").isUUID()];

export const noteRules = [
  body("title", "Enter a title.")
    .isString().bail()
    .trim()
    .notEmpty().bail()
    .isLength({ max: 100 }).withMessage("Title can be at most 100 characters long."),
  body("text", "Enter the note text.")
    .isString().bail()
    .trim()
    .notEmpty().bail()
    .isLength({ max: 2000 }).withMessage("Text can be at most 2000 characters long."),
];