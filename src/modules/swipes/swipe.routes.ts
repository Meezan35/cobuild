import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth';
import { createSwipeHandler } from './swipe.controller';

export const swipeRouter = Router();

swipeRouter.use(requireAuth);
swipeRouter.post('/', createSwipeHandler);
