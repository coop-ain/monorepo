FROM node:18-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm

COPY package*.json pnpm-lock.yaml nx.json tsconfig.base.json ./
COPY apps/backend ./apps/backend
COPY shared ./shared

RUN pnpm install --frozen-lockfile

RUN pnpm db:generate

RUN pnpm nx build backend --configuration=production

FROM node:18-alpine AS production

WORKDIR /app

COPY --from=builder /app/dist/apps/backend ./
COPY --from=builder /app/apps/backend/src/shared/infrastructure/database/postgresql/prisma \
  /app/apps/backend/src/shared/infrastructure/database/postgresql/prisma

# Script de démarrage avec migrations prisma
RUN npm install --production && \
    echo '#!/bin/sh' > /app/start.sh && \
    echo 'set -e' >> /app/start.sh && \
    echo 'echo "🚀 Starting deployment migrations..."' >> /app/start.sh && \
    echo 'if ! npx prisma migrate deploy --schema=apps/backend/src/shared/infrastructure/database/postgresql/prisma/schema.prisma; then' >> /app/start.sh && \
    echo '  echo "❌ Migration failed! Container will exit..."' >> /app/start.sh && \
    echo '  exit 1' >> /app/start.sh && \
    echo 'fi' >> /app/start.sh && \
    echo 'echo "✅ Migrations completed!"' >> /app/start.sh && \
    echo 'echo "🌟 Starting application..."' >> /app/start.sh && \
    echo 'exec node main.js' >> /app/start.sh && \
    chmod +x /app/start.sh

ENV NODE_ENV=production
ENV ENABLE_WEBSOCKETS=true
ENV WS_TRANSPORTS=websocket,polling
ENV PORT=3000
EXPOSE 3000
CMD ["/app/start.sh"]
