import { z } from 'zod';

export const profileSchema = z.object({
  headline: z.string().trim().min(1).max(100),
  bio: z.string().trim().max(500),
  location: z.string().trim().max(100).optional(),
  githubUsername: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9-]{1,39}$/)
    .optional(),
  skills: z.array(z.string().trim().toLowerCase().min(1).max(30)).max(15),
  experienceLevel: z.enum(['STUDENT', 'JUNIOR', 'MID', 'SENIOR']),
  lookingFor: z.enum(['COLLABORATOR', 'COFOUNDER', 'MENTOR', 'MENTEE']),
});

export type ProfileInput = z.infer<typeof profileSchema>;
