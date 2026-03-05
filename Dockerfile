# syntax=docker.io/docker/dockerfile:1

FROM node:20-alpine AS base

# Установка зависимостей только когда нужно
FROM base AS deps
# libc6-compat нужен для некоторых нативных модулей
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Копируем файлы для установки зависимостей
COPY package.json package-lock.json* ./
RUN npm ci

# Сборка приложения
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Отключаем телеметрию Next.js
ENV NEXT_TELEMETRY_DISABLED=1

# Собираем приложение
RUN npm run build

# Прод-зависимости (без dev)
FROM base AS prod-deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Production образ
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Создаем пользователя для безопасности
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Копируем публичные файлы и билд
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/package.json ./package.json

# Копируем только прод-зависимости
COPY --from=prod-deps /app/node_modules ./node_modules

USER nextjs

EXPOSE 4000

ENV PORT=4000
ENV HOSTNAME="0.0.0.0"
ENV NEXT_PUBLIC_TINYMCE_API_KEY="qu8gahwqf4sz5j8567k7fmk76nqedf655jhu2c0d9bhvc0asx"

# Отключаем проверку TLS сертификатов (как в package.json start скрипте)
ENV NODE_TLS_REJECT_UNAUTHORIZED=0

# Запускаем next start без standalone
CMD ["npm", "run", "start", "--", "-p", "4000"]
