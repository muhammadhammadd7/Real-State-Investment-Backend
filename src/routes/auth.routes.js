const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");
const { asyncHandler } = require("../utils/asyncHandler");
const authController = require("../controllers/auth.controller");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: {
    success: false,
    message: "Too many login attempts, please try again later.",
  },
});

const registerValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ max: 100 })
    .withMessage("Name too long"),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const loginValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

const forgotPasswordValidation = [
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email")
    .normalizeEmail(),
];

function registerAuthRoutes(router) {
  router.post(
    "/register",
    registerValidation,
    asyncHandler(authController.register),
  );
  router.post(
    "/login",
    loginLimiter,
    loginValidation,
    asyncHandler(authController.login),
  );
  router.post(
    "/forgot-password",
    forgotPasswordValidation,
    asyncHandler(authController.forgotPassword),
  );
  return router;
}

module.exports = { registerAuthRoutes };
