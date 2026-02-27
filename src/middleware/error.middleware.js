const jwt = require("jsonwebtoken");

const isProduction = process.env.NODE_ENV === "production";

/**
 * Normalize express-validator errors into a single message or array.
 * @param {import('express-validator').ValidationError[]} errors
 * @returns {{ message: string, errors?: Array<{ path: string, msg: string }> }}
 */
function formatValidationErrors(errors) {
  const details = errors.map((e) => ({ path: e.path, msg: e.msg }));
  const message = errors.map((e) => e.msg).join("; ") || "Validation failed";
  return { message, errors: details };
}

/**
 * Global error handler. Must be registered last.
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
function errorMiddleware(err, req, res, next) {
  let status = 500;
  let message = "Internal server error";
  let body = { success: false, message };

  // express-validator: validationResult was used and has errors (passed via next(err) with code)
  if (err.type === "validation" && err.errors) {
    status = 400;
    body = { success: false, ...formatValidationErrors(err.errors) };
    return res.status(status).json(body);
  }

  // JWT errors
  if (err instanceof jwt.JsonWebTokenError) {
    status = 401;
    message = "Invalid token";
    body = { success: false, message };
    return res.status(status).json(body);
  }
  if (err instanceof jwt.TokenExpiredError) {
    status = 401;
    message = "Token expired";
    body = { success: false, message };
    return res.status(status).json(body);
  }

  // Custom 401 from auth middleware (missing token)
  if (err.statusCode === 401) {
    status = 401;
    body = {
      success: false,
      message: err.message || "Authentication required",
    };
    return res.status(status).json(body);
  }

  // Multer errors (err.code set by multer)
  if (err.code === "LIMIT_FILE_SIZE") {
    status = 400;
    message = "File too large. Maximum size is 10MB per file.";
    body = { success: false, message };
    return res.status(status).json(body);
  }
  if (err.code === "LIMIT_UNEXPECTED_FILE") {
    status = 400;
    message =
      "Unexpected file field. Use previousAuctionSheet and latestAuctionSheet.";
    body = { success: false, message };
    return res.status(status).json(body);
  }
  if (err.code && err.code.startsWith("LIMIT_")) {
    status = 400;
    body = { success: false, message: err.message || "File upload error" };
    return res.status(status).json(body);
  }

  // Custom file validation (wrong type, etc.) from upload middleware
  if (err.code === "INVALID_FILE_TYPE") {
    status = 400;
    body = {
      success: false,
      message: err.message || "Only CSV files are allowed.",
    };
    return res.status(status).json(body);
  }

  // OpenAI / external API errors (avoid leaking keys or internals)
  if (err.openai || err.name === "APIError") {
    status = 502;
    message = "Analysis service temporarily unavailable. Please try again.";
    body = { success: false, message };
    return res.status(status).json(body);
  }

  // Explicit statusCode (e.g. 404)
  if (err.statusCode && typeof err.statusCode === "number") {
    status = err.statusCode;
    message = err.message || (status === 404 ? "Not found" : "Error");
    body = { success: false, message };
    return res.status(status).json(body);
  }

  // Generic: use err.message only in development
  if (!isProduction && err.message) {
    body = {
      success: false,
      message: err.message,
      ...(err.stack && { stack: err.stack }),
    };
  }

  res.status(status).json(body);
}

module.exports = { errorMiddleware };
