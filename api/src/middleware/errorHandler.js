'use strict';

const { ZodError } = require('zod');
const { Prisma } = require('@prisma/client');
const logger = require('../config/logger');
const { isProd } = require('../config');
const { ApiError } = require('../utils/apiResponse');

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, { code: 'ROUTE_NOT_FOUND' }));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = 'Internal server error';
  let code = 'INTERNAL_ERROR';
  let details;

  if (err instanceof ApiError || err.isApiError) {
    statusCode = err.statusCode;
    message = err.message;
    code = err.code;
    details = err.details;
  } else if (err instanceof ZodError) {
    statusCode = 422;
    message = 'Validation failed';
    code = 'VALIDATION_ERROR';
    details = err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // https://www.prisma.io/docs/orm/reference/error-reference
    if (err.code === 'P2002') {
      statusCode = 409;
      message = 'A record with this value already exists';
      code = 'DUPLICATE';
      details = { fields: err.meta?.target };
    } else if (err.code === 'P2025' || err.code === 'P2001') {
      statusCode = 404;
      message = 'Record not found';
      code = 'NOT_FOUND';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Referenced record does not exist';
      code = 'BAD_REFERENCE';
    } else if (err.code === 'P2000' || err.code === 'P2006' || err.code === 'P2007') {
      statusCode = 422;
      message = 'Validation failed';
      code = 'VALIDATION_ERROR';
    }
  } else if (err instanceof Prisma.PrismaClientValidationError) {
    // A query was built with bad input that slipped past zod — a bug or a
    // malformed request, but never something worth a 500 stack to the client.
    statusCode = 400;
    message = 'Invalid request';
    code = 'BAD_REQUEST';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
    code = 'INVALID_TOKEN';
  }

  // 5xx (and anything unexpected) gets a full stack in logs; 4xx is logged
  // at a lower level since it's usually client/user error, not a bug.
  const logPayload = { err, statusCode, code, path: req.originalUrl, method: req.method, userId: req.userId };
  if (statusCode >= 500) logger.error(logPayload, message);
  else logger.warn(logPayload, message);

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message: statusCode >= 500 && isProd ? 'Something went wrong. Please try again.' : message,
      details: isProd && statusCode >= 500 ? undefined : details,
    },
  });
}

module.exports = { notFound, errorHandler };
