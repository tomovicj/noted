import { body } from "express-validator";

export const registerRules = [
  body("email", "Enter a valid email address.")
    .isString().bail()
    .trim()
    .toLowerCase()
    .isEmail(),
  body("password", "Enter a password.")
    .isString().bail()
    .isLength({ min: 8 }).withMessage("Password must be at least 8 characters long.")
    // bcrypt only uses the first 72 bytes, so longer passwords are rejected.
    .custom((value: string) => Buffer.byteLength(value) <= 72)
    .withMessage("Password is too long."),
];

export const loginRules = [
  body("email", "Enter a valid email address.")
    .isString().bail()
    .trim()
    .toLowerCase()
    .isEmail(),
  body("password", "Enter a password.").isString().bail().notEmpty(),
];