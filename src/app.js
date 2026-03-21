require('dotenv').config();
const express = require('express');
const connectDB = require('./config/database');
const setupSwagger = require('./config/swagger');

// Importar routers
const mocksRouter = require('./routes/mocks.router');
const usersRouter = require('./routes/users.router');
const petsRouter = require('./routes/pets.router');
const adoptionRouter = require('./routes/adoption.router');

const app = express();
const PORT = process.env.PORT || 8080;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Conectar a la base de datos (solo si no es test)
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Swagger
setupSwagger(app);

// Rutas
app.use('/api/mocks', mocksRouter);
app.use('/api/users', usersRouter);
app.use('/api/pets', petsRouter);
app.use('/api/adoptions', adoptionRouter);

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.json({
    message: 'API de Mocking - Sistema de Usuarios y Mascotas',
    docs: 'http://localhost:8080/api/docs',
    endpoints: {
      mocks: {
        'GET /api/mocks/mockingpets': 'Genera mascotas mock',
        'GET /api/mocks/mockingusers': 'Genera 50 usuarios mock con formato MongoDB',
        'POST /api/mocks/generateData': 'Genera e inserta usuarios y mascotas en la BD'
      },
      users: {
        'GET /api/users': 'Obtiene todos los usuarios',
        'GET /api/users/:id': 'Obtiene un usuario por ID',
        'POST /api/users': 'Crea un nuevo usuario'
      },
      pets: {
        'GET /api/pets': 'Obtiene todas las mascotas',
        'GET /api/pets/:id': 'Obtiene una mascota por ID',
        'POST /api/pets': 'Crea una nueva mascota'
      },
      adoptions: {
        'GET /api/adoptions': 'Obtiene todas las adopciones',
        'GET /api/adoptions/:aid': 'Obtiene una adopción por ID',
        'POST /api/adoptions/:uid/:pid': 'Adopta una mascota (usuario uid adopta mascota pid)'
      }
    }
  });
});

// Manejo de errores 404
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Ruta no encontrada'
  });
});

// Iniciar servidor (solo si no es test)
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log('🚀 Servidor corriendo en http://localhost:' + PORT);
    console.log('📖 Swagger disponible en http://localhost:' + PORT + '/api/docs');
  });
}

module.exports = app;
