'use strict';

/**
 * One consistent envelope for every response so the Android client can
 * parse a single shape everywhere instead of per-endpoint guessing.
 */
class ApiError extends Error {
  constructor(statusCode, message, { code, details } = {}) {
    super(message);
    this.statusCode = statusCode;
    this.code = code || defaultCodeFor(statusCode);
    this.details = details;
    this.isApiError = true;
  }
}

function defaultCodeFor(statusCode) {
  const map = {
    400: 'BAD_REQUEST',
    401: 'UNAUTHORIZED',
    403: 'FORBIDDEN',
    404: 'NOT_FOUND',
    409: 'CONFLICT',
    422: 'UNPROCESSABLE',
    429: 'RATE_LIMITED',
    500: 'INTERNAL_ERROR',
  };
  return map[statusCode] || 'ERROR';
}

function ok(res, data, meta) {
  return res.status(200).json({ success: true, data, meta });
}

function created(res, data, meta) {
  return res.status(201).json({ success: true, data, meta });
}

function noContent(res) {
  return res.status(204).send();
}

module.exports = { ApiError, ok, created, noContent };
