const errorHandler = (err, req, res, next) => {
  // Default status code and message
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation Error';
    errors = {};
    Object.keys(err.errors).forEach((key) => {
      errors[key] = err.errors[key].message;
    });
  }

  // Handle Mongoose Duplicate Key Error (e.g. unique email or isbn)
  if (err.code === 11000) {
    statusCode = 400;
    message = 'Duplicate field value entered';
    errors = {};
    Object.keys(err.keyValue).forEach((key) => {
      errors[key] = `${key} must be unique. '${err.keyValue[key]}' already exists.`;
    });
  }

  // Handle Mongoose CastError (e.g. invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Send structured JSON error response
  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    // Do not include stack trace for clean API structure (keeps it secure and complies with exam instructions)
    timestamp: new Date().toISOString()
  });
};

module.exports = errorHandler;
