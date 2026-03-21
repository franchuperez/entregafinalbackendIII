# Sistema de Mocking - Usuarios y Mascotas 🐾

Sistema completo de generación de datos mock para usuarios y mascotas con persistencia en MongoDB, documentación Swagger, tests funcionales y soporte Docker.

---

## 🐳 Imagen Docker

La imagen del proyecto está disponible públicamente en Docker Hub:

```
docker pull franchupereze46/mocking-users-pets:latest
```

🔗 Link directo: https://hub.docker.com/r/franchupereze46/mocking-users-pets

---

## 📋 Características Implementadas

### ✅ Entrega N°1
- Router Mocks bajo `/api/mocks`
- Endpoint migrado `/mockingpets`
- Módulo de Mocking (`src/utils/mocking.js`)
- Generación de usuarios con bcrypt + roles aleatorios
- Endpoint GET `/mockingusers` (50 usuarios)
- Endpoint POST `/generateData`

### ✅ Entrega Final
- **Documentación Swagger** del módulo Users en `/api/docs`
- **Router de Adopciones** (`adoption.router.js`) con 3 endpoints
- **Tests funcionales** para todos los endpoints de adoption.router.js
- **Dockerfile** multi-stage con usuario no-root y healthcheck
- **Imagen publicada** en Docker Hub

---

## 🚀 Instalación y Ejecución

### Opción 1: Con Docker (recomendado)

**Prerrequisitos:** Docker instalado.

#### Ejecutar con la imagen de Docker Hub:
```bash
docker run -d \
  -p 8080:8080 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/adoptme \
  --name mocking-app \
  franchupereze46/mocking-users-pets:latest
```

#### Construir la imagen localmente:
```bash
# Clonar / descargar el proyecto
git clone <repo-url>
cd mocking-users-pets

# Construir la imagen
docker build -t mocking-users-pets .

# Ejecutar el contenedor
docker run -d \
  -p 8080:8080 \
  -e MONGODB_URI=mongodb://host.docker.internal:27017/adoptme \
  --name mocking-app \
  mocking-users-pets
```

#### Verificar que está corriendo:
```bash
docker ps
curl http://localhost:8080
```

#### Detener el contenedor:
```bash
docker stop mocking-app
docker rm mocking-app
```

---

### Opción 2: Sin Docker (local)

**Prerrequisitos:** Node.js v16+, MongoDB corriendo localmente.

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env

# 3. Iniciar MongoDB
mongod

# 4. Iniciar el servidor
npm run dev      # con nodemon (desarrollo)
npm start        # producción
```

El servidor estará disponible en `http://localhost:8080`

---

## 📖 Documentación Swagger

Una vez el servidor está corriendo, accedé a la documentación interactiva:

```
http://localhost:8080/api/docs
```

Módulos documentados:
- **Users** — CRUD completo con esquemas y ejemplos

---

## 🧪 Tests Funcionales

Los tests cubren todos los endpoints del router `adoption.router.js` usando **Mocha + Chai** y una base de datos en memoria (**mongodb-memory-server**).

### Ejecutar los tests:
```bash
npm test
```

### Cobertura de tests:

| Endpoint | Método | Casos probados |
|---|---|---|
| `/api/adoptions` | GET | lista vacía, lista con datos, datos populados |
| `/api/adoptions/:aid` | GET | ID válido, 404 no encontrado, ID inválido |
| `/api/adoptions/:uid/:pid` | POST | éxito, pet marcada adoptada, user actualizado, user no existe, pet no existe, pet ya adoptada |

---

## 📚 Endpoints Disponibles

### Mocks
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/mocks/mockingpets` | Genera mascotas mock (sin insertar) |
| GET | `/api/mocks/mockingusers` | Genera 50 usuarios mock con bcrypt |
| POST | `/api/mocks/generateData` | Genera e inserta en BD `{users, pets}` |

### Users
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/users` | Obtiene todos los usuarios |
| GET | `/api/users/:id` | Obtiene usuario por ID |
| POST | `/api/users` | Crea un nuevo usuario |

### Pets
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/pets` | Obtiene todas las mascotas |
| GET | `/api/pets/:id` | Obtiene mascota por ID |
| POST | `/api/pets` | Crea una nueva mascota |

### Adoptions
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/adoptions` | Obtiene todas las adopciones |
| GET | `/api/adoptions/:aid` | Obtiene adopción por ID |
| POST | `/api/adoptions/:uid/:pid` | Usuario `uid` adopta mascota `pid` |

---

## 📁 Estructura del Proyecto

```
.
├── src/
│   ├── config/
│   │   ├── database.js          # Configuración MongoDB
│   │   └── swagger.js           # Configuración Swagger/OpenAPI
│   ├── docs/
│   │   └── users.swagger.js     # Documentación Swagger del módulo Users
│   ├── models/
│   │   ├── User.js              # Modelo de Usuario
│   │   ├── Pet.js               # Modelo de Mascota
│   │   └── Adoption.js          # Modelo de Adopción
│   ├── routes/
│   │   ├── mocks.router.js      # Router de mocks
│   │   ├── users.router.js      # Router de usuarios
│   │   ├── pets.router.js       # Router de mascotas
│   │   └── adoption.router.js   # Router de adopciones
│   ├── services/
│   │   ├── user.service.js      # Servicio de usuarios
│   │   ├── pet.service.js       # Servicio de mascotas
│   │   └── adoption.service.js  # Servicio de adopciones
│   ├── utils/
│   │   └── mocking.js           # Generación de datos mock
│   └── app.js                   # Aplicación principal
├── test/
│   └── adoption.test.js         # Tests funcionales adopciones
├── .dockerignore
├── .env.example
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

---

## 🐳 Docker — Guía Completa

### Construir la imagen
```bash
docker build -t mocking-users-pets:latest .
```

### Publicar en Docker Hub
```bash
# Login
docker login

# Tagear con tu usuario
docker tag mocking-users-pets:latest franchupereze46/mocking-users-pets:latest

# Publicar
docker push franchupereze46/mocking-users-pets:latest
```

### Usar con docker-compose (recomendado — levanta app + MongoDB juntos)
```bash
# Levantar todo con un solo comando
docker-compose up -d

# Ver logs
docker-compose logs -f

# Detener
docker-compose down

# Detener y borrar volúmenes (borra datos de Mongo)
docker-compose down -v
```

---

## 🔧 Variables de Entorno

| Variable | Default | Descripción |
|---|---|---|
| `PORT` | `8080` | Puerto del servidor |
| `MONGODB_URI` | `mongodb://localhost:27017/adoptme` | URI de MongoDB |
| `NODE_ENV` | `development` | Entorno de ejecución |

---

## 🔧 Tecnologías

- **Node.js** — Entorno de ejecución
- **Express** — Framework web
- **MongoDB + Mongoose** — Base de datos y ODM
- **bcrypt** — Encriptación de contraseñas
- **@faker-js/faker** — Generación de datos mock
- **swagger-jsdoc + swagger-ui-express** — Documentación API
- **Mocha + Chai + chai-http** — Testing
- **mongodb-memory-server** — Base de datos en memoria para tests
- **Docker** — Containerización

---

## 🐛 Troubleshooting

**MongoDB no conecta en Docker:**
```bash
# Usar host.docker.internal para conectar al Mongo del host
docker run -e MONGODB_URI=mongodb://host.docker.internal:27017/adoptme ...
```

**Tests fallan en Windows:**
```bash
# Asegurate de tener cross-env instalado
npm install --save-dev cross-env
npm test
```

**Módulos no encontrados:**
```bash
npm install
```

---

## 👨‍💻 Autor

Proyecto desarrollado para **CoderHouse — Programación Backend**
