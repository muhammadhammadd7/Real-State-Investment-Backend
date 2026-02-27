const multer = require("multer");

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const allowedMimes = ["text/csv", "application/csv", "text/plain"];
  const isCsv =
    allowedMimes.includes(file.mimetype) ||
    (file.originalname && file.originalname.toLowerCase().endsWith(".csv"));
  if (!isCsv) {
    const err = new Error("Only CSV files are allowed.");
    err.code = "INVALID_FILE_TYPE";
    return cb(err, false);
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

/**
 * Multer middleware for two CSV fields: previousAuctionSheet, latestAuctionSheet.
 * Use on routes that expect multipart/form-data with these two files.
 */
const uploadAnalysisSheets = upload.fields([
  { name: "previousAuctionSheet", maxCount: 1 },
  { name: "latestAuctionSheet", maxCount: 1 },
]);

module.exports = { uploadAnalysisSheets };
