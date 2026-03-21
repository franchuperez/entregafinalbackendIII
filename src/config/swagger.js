const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Mocking - Usuarios y Mascotas',
      version: '1.0.0',
      description: 'Documentación de la API para el sistema de usuarios, mascotas y adopciones. Proyecto CoderHouse Backend.',
      contact: {
        name: 'CoderHouse Backend'
      }
    },
    servers: [
      {
        url: 'http://localhost:8080',
        description: 'Servidor de desarrollo'
      }
    ]
  },
  apis: [
    './src/docs/*.swagger.js',
    './src/routes/*.js'
  ]
};

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API Mocking Docs'
  }));

  app.get('/api/docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  console.log('📖 Swagger disponible en http://localhost:8080/api/docs');
};

module.exports = setupSwagger;
