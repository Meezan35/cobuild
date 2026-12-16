import { PrismaClient } from '@prisma/client';
import { faker } from '@faker-js/faker';
import argon2 from 'argon2';

const prisma = new PrismaClient();

const SEED_COUNT = 30;
const SEED_PASSWORD = 'Password123!'; // dev only, never used outside local seed data

// Edit these to match your schema (enum values, or plain strings)
const SKILLS = [
  'TypeScript',
  'React',
  'Node.js',
  'Python',
  'Go',
  'Rust',
  'PostgreSQL',
  'Docker',
  'AWS',
  'GraphQL',
];
const LEVELS = ['STUDENT', 'JUNIOR', 'MID', 'SENIOR'] as const;
const LOOKING_FOR = ['COLLABORATOR', 'COFOUNDER', 'MENTOR', 'MENTEE'] as const;

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed a production database');
  }

  faker.seed(42); // same fake data on every machine
  const passwordHash = await argon2.hash(SEED_PASSWORD, {
    type: argon2.argon2id,
  });
  const now = Date.now();

  for (let i = 1; i <= SEED_COUNT; i++) {
    const email = `seed-user-${i}@example.com`;

    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: faker.person.fullName(),
        passwordHash,
        profile: {
          create: {
            headline: faker.person.jobTitle(),
            bio: faker.lorem.sentences(2),
            location: `${faker.location.city()}, ${faker.location.country()}`,
            githubUsername: `${faker.internet
              .username()
              .toLowerCase()
              .replace(/[^a-z0-9-]/g, '')}${i}`,
            skills: faker.helpers.arrayElements(SKILLS, { min: 2, max: 5 }),
            experienceLevel: faker.helpers.arrayElement(LEVELS),
            lookingFor: faker.helpers.arrayElement(LOOKING_FOR),
            createdAt: new Date(now - i * 60_000), // one minute apart, so ordering is visible
          },
        },
      },
    });
  }

  console.log(`Seeded ${SEED_COUNT} users`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
