

import { defineConfig } from '@prisma/config';
import 'dotenv/config';

export default defineConfig({
  // New location for seed config
  migrations: {
    seed: 'ts-node prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});