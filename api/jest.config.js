'use strict';

module.exports = {
  testEnvironment: 'node',
  // Unit tests only; test/smoke.e2e.js is a manual end-to-end run against a
  // real Postgres (see its header) and is not a Jest suite.
  testMatch: ['**/test/**/*.test.js'],
  setupFiles: ['<rootDir>/test/env.setup.js'],
};
