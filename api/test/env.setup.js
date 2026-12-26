'use strict';

// src/config validates required settings at import time and exits if they
// are missing. Unit tests never touch the database or real secrets, so give
// them harmless placeholders — a real .env (or CI secrets) still wins.
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://test:test@localhost:5432/lik_test';
process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret-0123456789abcdef0123456789';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret-0123456789abcdef012345678';
process.env.FIELD_ENCRYPTION_KEY = process.env.FIELD_ENCRYPTION_KEY || '0'.repeat(64);
process.env.HASH_PEPPER = process.env.HASH_PEPPER || 'test-pepper-value';
process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'error';
