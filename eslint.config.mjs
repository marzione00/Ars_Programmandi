// The rules of the JavaScript of the site, of the tests and of the tools: npx eslint .
// The form of the text (spaces, quotes, width) is of Prettier; here there are the ones on the meaning.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['site/vendor/**', 'node_modules/**', 'tests/fixtures/**', 'site/en/**'] },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: 2025, sourceType: 'module', globals: { ...globals.browser } },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      'arrow-body-style': ['error', 'as-needed'],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-throw-literal': 'error',
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', caughtErrors: 'none' }],
      'no-var': 'error',
      'object-shorthand': ['error', 'always', { avoidQuotes: true }],
      'one-var': ['error', 'never'],
      'prefer-const': ['error', { destructuring: 'all' }],
      'prefer-template': 'off',
      // Control characters are what several expressions look for, in names and texts that come from outside.
      'no-control-regex': 'off',
      // No text becomes code or markup: the pages forbid it, and here it is refused before.
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
    },
  },
  { files: ['site/**/*.js'], languageOptions: { sourceType: 'script' } },
  { files: ['site/sw.js'], languageOptions: { globals: { ...globals.serviceworker } } },
  {
    files: ['site/assets/**/worker*.mjs', 'site/assets/common/r-worker.js'],
    languageOptions: { globals: { ...globals.worker } },
  },
  { files: ['tests/**/*.mjs', 'tools/**/*.mjs', '*.mjs'], languageOptions: { globals: { ...globals.node } } },
];
