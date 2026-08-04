const env = require('../config/env');

const swaggerSpec = {
  openapi: '3.0.0',
  info: {
    title: 'E-commerce API',
    version: '1.0.0',
    description: 'Production-grade REST API for an e-commerce platform',
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: 'Local development server',
    },
  ],
  tags: [
    { name: 'Auth', description: 'Authentication endpoints' },
    { name: 'Products', description: 'Product management endpoints' },
  ],
  paths: {
    '/': {
      get: {
        summary: 'Service status',
        tags: ['System'],
        responses: {
          200: {
            description: 'Service is running',
            content: {
              'application/json': {
                example: {
                  message: 'E-commerce API is running',
                  status: 'ok',
                },
              },
            },
          },
        },
      },
    },
    '/health': {
      get: {
        summary: 'Health check',
        tags: ['System'],
        responses: {
          200: {
            description: 'Service is healthy',
            content: {
              'application/json': {
                example: {
                  status: 'ok',
                  message: 'Service is healthy',
                },
              },
            },
          },
        },
      },
    },
  },
};

module.exports = swaggerSpec;