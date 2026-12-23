import type { Config } from 'jest';

// Ensure env vars required by ConfigModule Joi schema are present for ALL tests
// (must be set here because TypeScript hoists imports above inline process.env assignments)
// Matches docker-compose.yml and CI; also keeps tests off any database named in .env.
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/luggageshare?schema=public';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'ci-test-jwt-secret-32-characters!';
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || 'ci-test-refresh-secret-32-chars!!';

const config: Config = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    'src/**/*.(t|j)s',
    '!src/**/*.dto.ts',
    '!src/**/*.module.ts',
    '!src/main.ts',
  ],
  coverageDirectory: './coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};

export default config;
