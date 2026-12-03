# VoltStore — интернет-магазин электроники

Next.js 15 (App Router) + TypeScript, Prisma + Neon Postgres, NextAuth, RU/EN локализация.
Требования к продукту — в [PRD.md](PRD.md), спецификация — в [SPEC.md](SPEC.md), план работ — в [TASKS.md](TASKS.md).

## Быстрый старт

```bash
npm install          # также выполнит prisma generate
cp .env.example .env.local
npm run dev          # http://localhost:3000 → редирект на /ru
```

Без `DATABASE_URL` сайт работает на моковых данных из `mocks/products.ts`:
каталог, корзина и тестовое оформление заказа доступны, но заказы не сохраняются на сервере,
а онлайн-оплата (Payme/Click/Stripe) недоступна.

## База данных

```bash
# DATABASE_URL в .env.local должен указывать на Neon (или любой Postgres)
npx prisma migrate deploy    # применить миграции (или npx prisma db push для прототипа)
npx tsx prisma/seed.ts       # заполнить каталог стартовыми товарами
```

Схема — `prisma/schema.prisma`, конфигурация — `prisma.config.ts`.

## Переменные окружения

Полный список с комментариями — в [.env.example](.env.example). Главное:

| Переменная | Зачем |
|---|---|
| `DATABASE_URL` | Подключение к Neon Postgres |
| `NEXTAUTH_SECRET` | Подпись сессий. **Обязательна в production** |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Вход через Google |
| `ADMIN_EMAILS` | Кто имеет доступ к `/[locale]/admin` |
| `PAYMENT_TEST_MODE` | Тестовая оплата без списания (в production — только явно `true`) |
| `PAYME_*`, `CLICK_*`, `STRIPE_*` | Ключи платёжных провайдеров |
| `NEXT_PUBLIC_SITE_URL` | Адрес сайта для возврата после оплаты |

## Админ-панель

Адрес: `/ru/admin`. Доступ проверяется **на сервере** по сессии NextAuth:
администратор — пользователь с ролью `ADMIN` в таблице `User` или с email из `ADMIN_EMAILS`.
Демо-вход администратором не бывает. Для скриптов можно задать `ADMIN_API_KEY`
и вызывать `/api/admin` с заголовком `Authorization: Bearer <ключ>`.

## Оплата

- Заказ всегда создаётся в статусе `PENDING`; цены, доставку и остатки считает сервер.
- Статус `PAID` ставится только:
  - сервером при тестовой оплате (`PAYMENT_TEST_MODE`), деньги не списываются;
  - по webhook провайдера после проверки подписи:
    `/api/payments/webhook?provider=payme|click|stripe`.
- Повторные события с тем же `transactionId` не обрабатываются дважды; сумма сверяется с заказом.
- Payme: реализован только `PerformTransaction` — перед боевым запуском нужен полный
  JSON-RPC протокол мерчанта.

## Номера заказов

Формат `VLT-YYYYMMDD-XXXXXXXXXX` (10 криптослучайных символов). Номер служит
ссылкой на заказ, поэтому его нельзя подобрать перебором.

## Скрипты

| Команда | Что делает |
|---|---|
| `npm run dev` | Режим разработки |
| `npm run build` | `prisma generate` + production-сборка |
| `npm start` | Запуск собранного приложения |
| `npm run type-check` | Проверка типов TypeScript |
| `npm run lint` | ESLint |

## Тесты

Автотестов пока нет. Ручная проверка основного сценария:
каталог → карточка товара → корзина → оформление заказа (тестовая карта) →
страница заказа со статусом «Оплачен» → смена статуса в админке.

## Структура

```
app/[locale]/     страницы (ru/en)
app/api/          REST API: orders, payments, admin, auth
components/       UI-компоненты
lib/              серверная логика, store, оплата, авторизация
messages/         словари RU/EN
mocks/            моковые товары (fallback без БД)
prisma/           схема и seed
mobile/           Expo-приложение (отдельный проект)
```
