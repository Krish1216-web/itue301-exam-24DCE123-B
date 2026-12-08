function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
    });
  }

  if (err.code === 11000) {
    const keyFields = Object.keys(err.keyPattern || {});
    let message = 'Duplicate record conflict.';
    if (keyFields.includes('email')) {
      message = 'Email is already registered.';
    } else if (
      keyFields.includes('doctorId') &&
      keyFields.includes('date') &&
      keyFields.includes('timeSlot')
    ) {
      message = 'This time slot is already booked for the selected doctor.';
    }
    return res.status(409).json({
      success: false,
      message,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'resource'} identifier.`,
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message:
        err.name === 'TokenExpiredError'
          ? 'Authentication token has expired.'
          : 'Invalid authentication token.',
    });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('[ERROR]', err);
  }

  return res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 ? 'Internal server error.' : err.message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
