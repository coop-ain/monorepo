FROM node:18-alpine AS builder

WORKDIR /app

RUN npm install -g pnpm

COPY package*.json pnpm-lock.yaml ./

ENV HUSKY=0

RUN pnpm install --frozen-lockfile

COPY . .

RUN pnpm nx build frontend --configuration=production

FROM nginx:alpine

COPY --from=builder /app/dist/apps/frontend/browser /usr/share/nginx/html

RUN echo 'server { \
    listen 8080; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 8080
