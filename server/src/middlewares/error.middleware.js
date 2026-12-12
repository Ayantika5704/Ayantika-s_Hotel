import { ApiError } from '../utils/apiError.js';

export function errorMiddleware(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors || [],
    });
  }

  if (err?.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: messages.join(', ') || 'Validation failed',
      errors: messages,
    });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      statusCode: 409,
      message: `A record with this ${field} already exists.`,
      errors: [],
    });
  }

  if (err?.name === 'CastError') {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: `Invalid ${err.path || 'identifier'}.`,
      errors: [],
    });
  }

  if (err?.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      message: err.message || 'File upload error',
      errors: [],
    });
  }

  console.error('[server error]', err);
  const statusCode = err?.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message: err?.message || 'Internal server error',
    errors: [],
  });
}
