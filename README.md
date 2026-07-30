# Магазин автозапчастей - AutoParts Shop

Fullstack monorepo проект для магазина автозапчастей с AI-поиском отзывов.

## Технологии

- **Backend**: NestJS + TypeScript + Prisma + PostgreSQL
- **Frontend**: Next.js 16.2 + TailwindCSS
- **Admin**: Next.js 16.2 + TailwindCSS
- **AI**: Perplexica + Ollama
- **Search**: SearXNG

## Структура проекта

```
autoparts-shop/
├── backend/           # NestJS API
├── frontend/          # Магазин (Next.js 16.2)
├── admin/             # Админ-панель (Next.js 16.2)
├── perplexica-config/ # Конфигурация Perplexica
├── docker-compose.yml # Оркестрация сервисов
└── README.md
```

## Запуск

```bash
docker-compose up -d
```

## Сервисы

| Сервис | Порт | URL |
|--------|------|-----|
| Frontend (магазин) | 3000 | http://localhost:3000 |
| Backend (API) | 4000 | http://localhost:4000 |
| Admin панель | 3002 | http://localhost:3002 |
| Perplexica | 3001 | http://localhost:3001 |
| SearXNG | 4080 | http://localhost:4080 |
| PostgreSQL | 5431 | localhost:5431 |

## Тестовые аккаунты

### Покупатель
- **Email**: buyer@autoparts.ru
- **Пароль**: buyer123
- **Роль**: buyer

### Администратор
- **Email**: admin@autoparts.ru
- **Пароль**: admin123
- **Роль**: admin

### Поддержка
- **Email**: support@autoparts.ru
- **Пароль**: support123
- **Роль**: support

## API Endpoints

### Аутентификация
- `POST /auth/register` - Регистрация
- `POST /auth/login` - Вход
- `GET /auth/me` - Текущий пользователь

### Товары
- `GET /products` - Список товаров
- `GET /products/:id` - Карточка товара
- `POST /products` - Создать товар (admin)
- `PATCH /products/:id` - Обновить товар (admin)
- `DELETE /products/:id` - Удалить товар (admin)

### Корзина
- `GET /cart` - Корзина
- `POST /cart/items` - Добавить в корзину
- `PATCH /cart/items/:id` - Изменить количество
- `DELETE /cart/items/:id` - Удалить из корзины

### Заказы
- `POST /orders` - Оформить заказ
- `GET /orders` - Мои заказы
- `GET /orders/:id` - Детали заказа
- `PATCH /orders/:id/status` - Изменить статус (admin)

### AI
- `GET /ai/config` - Конфигурация AI
- `PATCH /ai/config` - Изменить конфигурацию (admin)
- `POST /ai/search-reviews` - Поиск отзывов

### Аналитика (admin)
- `GET /analytics/dashboard` - Дашборд
- `GET /analytics/orders` - Статистика заказов
- `GET /analytics/products` - Топ товаров

### Пользователи (admin)
- `GET /admin/users` - Список пользователей
- `PATCH /admin/users/:id/role` - Изменить роль

## Разработка

### Backend
```bash
cd backend
npm install
npm run start:dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Admin
```bash
cd admin
npm install
npm run dev -p 3002
```

## Тестовые данные

БД содержит:
- 3 роли (buyer, admin, support)
- 3 пользователя (покупатель, админ, поддержка)
- 5 марок авто (Toyota, BMW, Volkswagen, Lada, Hyundai)
- 5 моделей авто
- 5 модификаций
- 3 категории (Двигатель, Тормоз��, Подвеска)
- 3 производителя (Bosch, NGK, Denso)
- 3 товара (свечи, колодки, амортизаторы)
- 1 поставщик

## Переменные окружения

### Backend (.env)
```
DATABASE_URL=postgresql://autoparts_user:autoparts_pass@postgres:5432/autoparts
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=604800
PERPLEXICA_URL=http://perplexica:3000
ENCRYPTION_KEY=your_32_byte_encryption_key_here
PORT=4000
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://backend:4000
```

### Admin (.env)
```
NEXT_PUBLIC_API_URL=http://backend:4000
```