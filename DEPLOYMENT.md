# Деплой Codium Platform в продакшен (Vercel + PostgreSQL)

## 1. Переменные окружения (Environment Variables)

Укажите в панели хостинга (Vercel → Project Settings → Environment Variables):

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/codium?sslmode=require"
AUTH_SECRET="сгенерируйте-случайную-строку-от-32-символов"
GEMINI_API_KEY="ваш-ключ-google-ai-studio"
COOKIE_SECURE="true"
ENABLE_LOCAL_EMULATORS="false"
NEXT_PUBLIC_ENABLE_LOCAL_EMULATORS="false"
```

## 2. Переключение базы с локальной SQLite на PostgreSQL

Локальная разработка использует `SQLite` (`prisma/dev.db`) для быстрого старта. Для serverless-деплоя на Vercel переключите `provider` в `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Затем выполните:

```bash
npx prisma db push
npx prisma generate
```

При первом запросе к платформе (например, открытии `/login` или `/api/auth/login`) автосидинг (`ensureSeeded()`) автоматически создаст учебные группы, 16 уроков, товары магазина и стартовые аккаунты.

## 3. Команды проверки перед релизом

```bash
npm run lint
npm run build
npm run test:e2e
```
