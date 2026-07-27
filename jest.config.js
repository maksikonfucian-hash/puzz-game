module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
  collectCoverageFrom: [
    'src/game/**/*.ts',
    'src/services/progress.ts',
    '!src/game/levelAnalysis.ts',
  ],
};
