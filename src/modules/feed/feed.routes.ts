import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth';
import { getFeedHandler } from './feed.controller';

export const feedRouter = Router();

feedRouter.use(requireAuth);
feedRouter.get('/', getFeedHandler);
