const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const env = require('./config/env');
const connectDatabase = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const accountRoutes = require('./routes/accountRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const analysisRoutes = require('./routes/analysisRoutes');
const progressRoutes = require('./routes/progressRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

// Required behind Vercel / reverse proxies for express-rate-limit
app.set('trust proxy', 1);

function getAllowedOrigins() {
  const origins = new Set(['http://localhost:5173', 'http://127.0.0.1:5173']);

  if (env.clientUrl && env.clientUrl !== '*') {
    env.clientUrl
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .forEach((origin) => origins.add(origin));
  }

  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }

  return origins;
}

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.clientUrl === '*') {
        return callback(null, true);
      }
      const allowed = getAllowedOrigins();
      if (allowed.has(origin) || origin.endsWith('.vercel.app')) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'CreditBoost API',
    status: 'healthy',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB is connected on serverless cold starts before hitting DB routes
app.use('/api', async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/report', reportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
