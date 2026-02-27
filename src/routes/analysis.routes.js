const { body } = require("express-validator");
const { Router } = require("express");
const { asyncHandler } = require("../utils/asyncHandler");
const { authMiddleware } = require("../middleware/auth.middleware");
const { uploadAnalysisSheets } = require("../middleware/upload.middleware");
const analysisController = require("../controllers/analysis.controller");

const router = Router();

const analyzeValidation = [
  body("prompt").trim().notEmpty().withMessage("Prompt is required"),
];

router.post(
  "/analyze",
  authMiddleware,
  uploadAnalysisSheets,
  analyzeValidation,
  asyncHandler(analysisController.analyze),
);

module.exports = router;
