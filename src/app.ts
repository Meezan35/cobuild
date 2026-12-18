import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env';
import { healthRouter } from './modules/health/health.routes';
import { authRouter } from './modules/auth/auth.routes';
import { errorHandler } from './middleware/error-handler';
import cookieParser from 'cookie-parser';
import { profilesRouter } from './modules/profiles/profile.routes';
import { feedRouter } from './modules/feed/feed.routes';
import { swipeRouter } from './modules/swipes/swipe.routes';
import { matchRouter } from './modules/matches/match.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  app.use(express.json());

  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.use('/api/v1/health', healthRouter);
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/profiles', profilesRouter);
  app.use('/api/v1/feed', feedRouter);
  app.use('/api/v1/swipes', swipeRouter);
  app.use('/api/v1/matches', matchRouter);
  app.use(errorHandler);

  return app;
}
