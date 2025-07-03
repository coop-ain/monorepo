FROM node:18-alpine AS builder

WORKDIR /app

COPY . .

RUN npm ci
RUN npx nx build frontend --configuration=production

# Image de production avec Nginx
FROM nginx:alpine

# Copier les fichiers buildés
COPY --from=builder /app/dist/apps/frontend/browser /usr/share/nginx/html

# Config Nginx simple pour SPA
RUN echo 'server { \
    listen 80; \
    root /usr/share/nginx/html; \
    index index.html; \
    location / { \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80
