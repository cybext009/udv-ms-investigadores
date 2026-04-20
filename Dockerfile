# =============================================================================
# Dockerfile - Microservicio de Investigadores
# =============================================================================
FROM node:20-alpine

# Crear directorio de la app
WORKDIR /app

# Copiar manifiestos e instalar dependencias (aprovechando caché de capas)
COPY package*.json ./
RUN npm install --omit=dev

# Copiar código fuente
COPY src ./src

# Usuario no-root por seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodeapp -u 1001 && \
    chown -R nodeapp:nodejs /app
USER nodeapp

# Puerto expuesto
EXPOSE 3001

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3001/health || exit 1

# Comando de inicio
CMD ["node", "src/index.js"]
