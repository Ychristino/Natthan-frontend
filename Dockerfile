# ─── Build stage ──────────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# install deps first (layer cache)
COPY package.json package-lock.json* ./
RUN npm ci --silent

COPY . .
RUN npm run build

# ─── Deploy stage ─────────────────────────────────────────────────────────────
# Lightweight image — copies dist into the shared volume at container startup.
# The frontend_build volume is mounted at /app/dist by docker-compose;
# nginx reads from it at /usr/share/nginx/html.
FROM alpine:3

WORKDIR /app

COPY --from=builder /app/dist ./build

CMD ["sh", "-c", "cp -r /app/build/. /app/dist && echo 'Frontend assets deployed to volume'"]
