import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { registerAuthRoutes } from './routes/auth.routes.js';
import analysisRoutes from './routes/analysis.routes.js';
import { errorMiddleware } from './middleware/error.middleware.js';

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use(generalLimiter);

const authRouter = express.Router();
registerAuthRoutes(authRouter);
app.use('/api/auth', authRouter);

app.use('/api', analysisRoutes);

app.use((req, res, next) => {
  const err = new Error('Not found');
  err.statusCode = 404;
  next(err);
});

app.use(errorMiddleware);

export default app;
