FROM node:18-alpine AS builder

WORKDIR /app
COPY . .
RUN npm ci
RUN npx nx build backend --configuration=production

FROM node:18-alpine AS production

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist/apps/backend ./

EXPOSE 3000
CMD ["node", "main.js"]
