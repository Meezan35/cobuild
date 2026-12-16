import { Router } from 'express';
import { requireAuth } from '../../middleware/require-auth';
import { getMyProfile, saveMyProfile } from './profile.controller';

export const profilesRouter = Router();

profilesRouter.use(requireAuth);
profilesRouter.get('/me', getMyProfile);
profilesRouter.put('/me', saveMyProfile);
