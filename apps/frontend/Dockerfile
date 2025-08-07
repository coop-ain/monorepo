FROM node:18-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm

COPY package*.json pnpm-lock.yaml nx.json tsconfig.base.json postcss.config.js tailwind.config.js ./
COPY apps/frontend ./apps/frontend
COPY shared ./shared

RUN pnpm install --frozen-lockfile

RUN pnpm nx build frontend --configuration=production

FROM nginx:alpine

COPY --from=builder /app/dist/apps/frontend/browser /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080
