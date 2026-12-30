# Деплой Codium Platform в продакшен (Vercel + PostgreSQL + LiveKit + Pusher + Gemini)

## 1. Переменные окружения (Environment Variables)

Добавьте их локально в `platform/.env` и в панели Vercel → Project Settings → Environment Variables:

```env
# База данных и авторизация
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/codium?sslmode=require"
AUTH_SECRET="случайная-строка-от-32-символов"
COOKIE_SECURE="true"
ENABLE_LOCAL_EMULATORS="false"
NEXT_PUBLIC_ENABLE_LOCAL_EMULATORS="false"

# 1. Google Gemini API (AI-песочница и Коди-бот)
GEMINI_API_KEY="ваш-ключ-из-google-ai-studio"

# 2. LiveKit Cloud (реальные групповые видеозвонки)
LIVEKIT_URL="wss://your-project.livekit.cloud"
LIVEKIT_API_KEY="ваш-livekit-api-key"
LIVEKIT_API_SECRET="ваш-livekit-api-secret"

# 3. Pusher Channels (облачный реалтайм мессенджера)
PUSHER_APP_ID="ваш-app-id"
PUSHER_KEY="ваш-key"
PUSHER_SECRET="ваш-secret"
PUSHER_CLUSTER="eu"
NEXT_PUBLIC_PUSHER_KEY="ваш-key"
NEXT_PUBLIC_PUSHER_CLUSTER="eu"
```

## 2. Переключение базы с локальной SQLite на PostgreSQL

Локальная разработка использует `SQLite` (`prisma/dev.db`). Для продакшена на Vercel переключите `provider` в `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Затем примените схему:

```bash
npx prisma db push
npx prisma generate
```

При первом входе на платформу автоматически создастся стартовый аккаунт преподавателя (`teacher@codium.school` / `codium123`) и каталог магазина — без тестовых учеников и уроков. Сразу после входа смените пароль или добавьте свою программу и первых учеников в `/app/teacher`.

## 3. Команды проверки перед релизом

```bash
npm run lint
npm run build
npm run test:e2e
```
