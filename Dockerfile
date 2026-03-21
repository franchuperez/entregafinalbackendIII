# ── Stage 1: Base ─────────────────────────────────────────────────────────────
FROM node:20-alpine AS base

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# ── Stage 2: Dependencias de producción ───────────────────────────────────────
FROM base AS deps
RUN npm ci --only=production

# ── Stage 3: Imagen final ─────────────────────────────────────────────────────
FROM node:20-alpine AS final

# Metadatos
LABEL maintainer="CoderHouse Backend"
LABEL description="API Mocking - Usuarios y Mascotas"
LABEL version="1.0.0"

WORKDIR /app

# Crear usuario no-root por seguridad
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copiar dependencias desde stage anterior
COPY --from=deps /app/node_modules ./node_modules

# Copiar el código fuente
COPY package*.json ./
COPY src/ ./src/

# Cambiar propietario de archivos al usuario no-root
RUN chown -R appuser:appgroup /app

# Usar usuario no-root
USER appuser

# Variables de entorno por defecto
ENV PORT=8080
ENV NODE_ENV=production
ENV MONGODB_URI=mongodb://host.docker.internal:27017/adoptme

# Exponer el puerto
EXPOSE 8080

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:8080/ || exit 1

# Comando de inicio
CMD ["node", "src/app.js"]
