import type { RequestHandler } from "express";
import { validationResult } from "express-validator";

export const validate: RequestHandler = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    next();
    return;
  }

  // Don't return the submitted value, or the password would end up in the response.
  const errors = result.array({ onlyFirstError: true }).map((error) => ({
    field: error.type === "field" ? error.path : "unknown",
    message: error.msg,
  }));
  res.status(400).json({ errors });
};