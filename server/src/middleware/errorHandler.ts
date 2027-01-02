import type { ErrorRequestHandler, RequestHandler } from "express";

export const apiNotFound: RequestHandler = (_req, res) => {
  res.status(404).json({ message: "Not found." });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  // Bad requests, such as broken JSON. Not logged, because the error contains the request body.
  if (error.status >= 400 && error.status < 500) {
    res.status(error.status).json({ message: "Invalid request." });
    return;
  }

  // Details stay in the server console and never reach the client.
  console.error(error);
  res.status(500).json({ message: "Something went wrong." });
};
