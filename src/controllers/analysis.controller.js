const { validationResult } = require("express-validator");
const csvService = require("../services/csv.service");
const openaiService = require("../services/openai.service");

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
 * POST /api/analyze
 * Expects multipart: previousAuctionSheet, latestAuctionSheet (CSV files), prompt (text).
 */
async function analyze(req, res, next) {
  const files = req.files || {};
  const previousFile = files.previousAuctionSheet?.[0];
  const latestFile = files.latestAuctionSheet?.[0];
  const prompt = req.body?.prompt?.trim();

  if (!previousFile || !latestFile) {
    return res.status(400).json({
      success: false,
      message:
        "Both previousAuctionSheet and latestAuctionSheet CSV files are required.",
    });
  }

  if (runValidation(req, next)) return;

  try {
    const [previousData, latestData] = await Promise.all([
      csvService.parseCsv(previousFile.buffer),
      csvService.parseCsv(latestFile.buffer),
    ]);

    const result = await openaiService.analyze(
      previousData,
      latestData,
      prompt || "",
    );
    return res.json(result);
  } catch (e) {
    next(e);
  }
}

module.exports = { analyze };
