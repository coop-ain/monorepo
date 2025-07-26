FROM node:18-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm

COPY package*.json pnpm-lock.yaml ./

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm nx build backend --configuration=production

FROM node:18-alpine AS production

WORKDIR /app

RUN npm install -g pnpm

COPY package*.json pnpm-lock.yaml ./

ENV HUSKY=0

RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist/apps/backend ./

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000
CMD ["pnpm", "start:prod"]
