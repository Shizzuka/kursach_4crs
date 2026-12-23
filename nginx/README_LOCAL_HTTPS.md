# Локальный запуск LexiForge с Nginx (HTTPS + WSS) и PostgreSQL 16

## 1. Подготовка сертификата (для показа с ноутбука)
```bash
mkdir -p nginx/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout nginx/ssl/lexiforge.key \
  -out nginx/ssl/lexiforge.crt \
  -subj "/CN=localhost"
```

## 2. Настройка `.env`
Скопируйте `.env.example` в `.env` и заполните:
- `SESSION_SECRET` — любая длинная случайная строка
- `POSTGRES_PASSWORD` — пароль базы данных PostgreSQL
- `ADMIN_PASSWORD` — пароль администратора (или создайте через мастер при первом входе)
- `DEMO_USER_PASSWORD` — опционально, чтобы автоматически создать демо-аккаунты (`nikita`, `elena`, `marcus`)
- `GEMINI_API_KEY` — ключ Gemini API (опционально)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — для реальной отправки писем подтверждения и сброса пароля

## 3. Запуск трёх контейнеров (PostgreSQL + LexiForge + Nginx)
```bash
docker compose -f docker-compose.prod.yml up -d --build
```
Приложение откроется по адресу `https://localhost` (HTTP на порту 80 автоматически перенаправится на HTTPS 443, а WebSocket `/ws/collab` работает по защищённому протоколу `wss://`).

## 4. Перенос текущих данных из SQLite в PostgreSQL
```bash
DATABASE_URL="postgresql://lexiforge:<ПАРОЛЬ>@localhost:5432/lexiforge" npm run db:migrate-pg
```

## 5. Запуск автотестов и нагрузочного теста
```bash
npm test
npm run test:load
```
