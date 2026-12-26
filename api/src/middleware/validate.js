'use strict';

const { ApiError } = require('../utils/apiResponse');

/**
 * Wraps a zod schema as Express middleware. Validates+coerces `body`,
 * `query`, and `params` in one shot and replaces req.<part> with the parsed
 * (typed, defaulted, stripped-of-unknown-keys) result, so controllers never
 * touch raw untrusted input.
 */
function validate(schema) {
  return function validateMiddleware(req, res, next) {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      throw new ApiError(422, 'Validation failed', { code: 'VALIDATION_ERROR', details });
    }

    if (result.data.body) req.body = result.data.body;
    if (result.data.query) req.query = result.data.query;
    if (result.data.params) req.params = result.data.params;
    next();
  };
}

module.exports = { validate };
