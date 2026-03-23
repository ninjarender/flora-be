const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Flora API',
      version: '1.0.0',
      description: 'REST API for Flora Flower Shop',
    },
    servers: [{ url: '/api', description: 'API server' }],
  },
  apis: ['./src/routes/api/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
