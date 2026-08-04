const logger = require('../config/logger');

const errorHandler = (error, req, res, next) => {
  const statusCode = error.statusCode || 500;

  logger.error(`${error.message}`, {
    method: req.method,
    url: req.originalUrl,
    statusCode,
    stack: error.stack,
  });

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal Server Error',
  });
};

module.exports = errorHandler;