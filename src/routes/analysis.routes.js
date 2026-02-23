import { body } from 'express-validator';
import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { uploadAnalysisSheets } from '../middleware/upload.middleware.js';
import * as analysisController from '../controllers/analysis.controller.js';

const router = Router();

const analyzeValidation = [
  body('prompt').trim().notEmpty().withMessage('Prompt is required'),
];

router.post(
  '/analyze',
  authMiddleware,
  uploadAnalysisSheets,
  analyzeValidation,
  asyncHandler(analysisController.analyze)
);

export default router;
