const { errorResponse } = require('../utils/response');

const errorHandler = (err, _req, res, _next) => {
  // Log full error in dev
  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return errorResponse(res, 400, messages.join('; '));
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return errorResponse(res, 409, `Duplicate value for "${field}".`);
  }

  // Mongoose CastError (bad ObjectId)
  if (err.name === 'CastError') {
    return errorResponse(res, 400, `Invalid format for "${err.path}".`);
  }

  // Default 500
  const statusCode = err.statusCode || 500;
  const message = err.message || 'An unexpected error occurred.';
  return errorResponse(res, statusCode, message);
};

module.exports = errorHandler;
