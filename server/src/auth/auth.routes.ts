import { Router, type CookieOptions, type Request } from "express";
import { validate } from "../middleware/validate.ts";
import { login, logout, refresh, REFRESH_TOKEN_TTL_MS, register } from "./auth.service.ts";
import { loginRules, registerRules } from "./auth.validators.ts";
import { loginLimiter } from "../middleware/loginLimiter.ts";

const REFRESH_COOKIE = "refreshToken";

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  path: "/api/auth", // Sent only to the auth routes.
};

function readRefreshCookie(req: Request): string | null {
  const token: unknown = req.cookies[REFRESH_COOKIE];
  return typeof token === "string" ? token : null;
}

const router = Router();

router.post("/register", ...registerRules, validate, async (req, res) => {
  const { email, password } = req.body;

  const created = await register(email, password);
  if (!created) {
    res.status(409).json({ message: "An account with this email already exists." });
    return;
  }

  res.status(201).json({ message: "Account created." });
});

router.post("/login", loginLimiter, ...loginRules, validate, async (req, res) => {
  const { email, password } = req.body;

  const tokens = await login(email, password, req.ip);
  if (!tokens) {
    res.status(401).json({ message: "Wrong email or password, or the account is temporarily locked." });
    return;
  }

  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...refreshCookieOptions,
    maxAge: REFRESH_TOKEN_TTL_MS
  });
  res.json({ accessToken: tokens.accessToken });
});

router.post("/refresh", (req, res) => {
  const refreshToken = readRefreshCookie(req);
  const tokens = refreshToken ? refresh(refreshToken, req.ip) : null;
  if (!tokens) {
    res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
    res.status(401).json({ message: "Session expired. Log in again." });
    return;
  }

  res.cookie(REFRESH_COOKIE, tokens.refreshToken, {
    ...refreshCookieOptions,
    maxAge: REFRESH_TOKEN_TTL_MS
  });
  res.json({ accessToken: tokens.accessToken });
});

router.post("/logout", (req, res) => {
  const refreshToken = readRefreshCookie(req);
  if (refreshToken) {
    logout(refreshToken, req.ip);
  }

  res.clearCookie(REFRESH_COOKIE, refreshCookieOptions);
  res.status(204).end();
});

export default router;