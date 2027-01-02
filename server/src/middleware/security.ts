import cors from "cors";
import type { RequestHandler } from "express";
import helmet from "helmet";
import config from "../config.ts";

export const securityHeaders = helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
    },
  },
  xFrameOptions: { action: "deny" },
  referrerPolicy: { policy: "same-origin" },
  xPoweredBy: false,
  noSniff: true
});

// The cors package only sets headers, so requests from other origins are rejected here.
export const rejectOtherOrigins: RequestHandler = (req, res, next) => {
  const origin = req.headers.origin;
  if (origin !== undefined && origin !== config.corsOrigin) {
    res.status(403).json({ message: "Origin not allowed." });
    return;
  }
  next();
};

// A fixed origin from .env. The Origin header is never copied into the response.
export const corsPolicy = cors({ origin: config.corsOrigin });
