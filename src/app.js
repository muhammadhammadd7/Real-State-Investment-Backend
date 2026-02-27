const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { registerAuthRoutes } = require("./routes/auth.routes");
const analysisRoutes = require("./routes/analysis.routes");
const { errorMiddleware } = require("./middleware/error.middleware");

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(express.json());

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});
app.use(generalLimiter);

const authRouter = express.Router();
registerAuthRoutes(authRouter);
app.use("/api/auth", authRouter);

app.use("/api", analysisRoutes);

app.use((req, res, next) => {
  const err = new Error("Not found");
  err.statusCode = 404;
  next(err);
});

app.use(errorMiddleware);

module.exports = app;
