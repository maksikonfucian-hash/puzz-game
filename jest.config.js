module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/tests/**/*.test.ts'],
  collectCoverageFrom: [
    'src/arcade/{engine,levels,solver}.ts',
    'src/game/**/*.ts',
    'src/services/progress.ts',
    '!src/game/levelAnalysis.ts',
  ],
};
