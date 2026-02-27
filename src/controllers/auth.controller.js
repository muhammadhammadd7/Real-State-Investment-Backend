const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const userModel = require("../models/user.model");

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const SALT_ROUNDS = 10;

function runValidation(req, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const err = new Error("Validation failed");
    err.type = "validation";
    err.errors = errors.array();
    return next(err);
  }
  return null;
}

/**
 * POST /api/auth/register
 */
async function register(req, res, next) {
  if (runValidation(req, next)) return;
  const { name, email, password } = req.body;

  try {
    const existing = await userModel.findByEmail(email);
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Email already registered" });
    }
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await userModel.createUser({ name, email, password: hashed });
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
    return res.status(201).json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (e) {
    next(e);
  }
}

/**
 * POST /api/auth/login
 */
async function login(req, res, next) {
  if (runValidation(req, next)) return;
  const { email, password } = req.body;

  try {
    const user = await userModel.findByEmail(email);
    if (!user) {
      console.log(user);
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log(match);
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
    return res.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (e) {
    next(e);
  }
}

/**
 * POST /api/auth/forgot-password (mock)
 */
async function forgotPassword(req, res, next) {
  if (runValidation(req, next)) return;

  res.status(200).json({
    success: true,
    message:
      "If an account exists with this email, you will receive password reset instructions.",
  });
}

module.exports = { register, login, forgotPassword };
