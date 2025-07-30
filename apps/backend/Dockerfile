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
COPY --from=builder /app/apps/backend/src/shared/infrastructure/database/postgresql/prisma/generated \
  /app/apps/backend/src/shared/infrastructure/database/postgresql/prisma/generated

RUN npm install --production

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000
CMD ["node", "main.js"]
