import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import courseRoutes from './routes/course.routes.js';
import questionRoutes from './routes/question.routes.js';
import documentRoutes from './routes/document.routes.js';
import examRoutes from './routes/exam.routes.js';
import attemptRoutes from './routes/attempt.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import revisionRoutes from './routes/revision.routes.js';
import settingsRoutes from './routes/settings.routes.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  // Support both direct host and Vercel preview/production origins
  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        const allowed = new Set([
          env.CLIENT_URL,
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://localhost:4000',
          'http://127.0.0.1:4000',
        ]);
        if (allowed.has(origin)) return cb(null, true);
        if (process.env.VERCEL && origin.endsWith('.vercel.app')) return cb(null, true);
        return cb(null, env.NODE_ENV !== 'production');
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));
  if (env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: 'RATE_LIMITED', message: 'Too many auth requests. Try again soon.' } },
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'examforge-ai-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authLimiter, authRoutes);
  app.use('/api/courses', courseRoutes);
  app.use('/api/questions', questionRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/exams', examRoutes);
  app.use('/api/attempts', attemptRoutes);
  app.use('/api', analyticsRoutes);
  app.use('/api/revision', revisionRoutes);
  app.use('/api/settings', settingsRoutes);

  // Serve built frontend in standalone production (Vercel serves client/dist via CDN)
  const clientDist = path.resolve(process.cwd(), '../client/dist');
  if (!process.env.VERCEL && env.NODE_ENV === 'production' && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API endpoint not found.' } });
  });

  app.use(errorHandler);
  return app;
}
