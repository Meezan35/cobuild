import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth';
import { listMatchesHandler } from './match.controller';

export const matchRouter = Router();

matchRouter.use(requireAuth);
matchRouter.get('/', listMatchesHandler);
