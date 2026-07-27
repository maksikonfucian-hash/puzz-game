const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  globalIgnores(['dist/**', 'build/**', 'artifacts/**']),
  expoConfig,
  {
    files: ['scripts/**/*.{ts,tsx}', 'tests/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        process: 'readonly',
      },
    },
  },
]);
