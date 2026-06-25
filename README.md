# TechStore - Интернет-магазин электроники

Полнофункциональное веб-приложение интернет-магазина с системой авторизации, корзиной покупок и оформлением заказов. Приложение позволяет пользователям просматривать каталог товаров, добавлять их в корзину и создавать заказы с автоматическим управлением складскими остатками через триггеры базы данных.

## Стек технологий

**Frontend:** React 18, Vite, Axios, CSS3  
**Backend:** Node.js, Express, JWT, Bcrypt  
**Database:** PostgreSQL (SQL триггеры, транзакции)  
**External API:** ExchangeRate-API (курсы валют)

## Функционал

- Регистрация и авторизация пользователей (bcrypt + JWT)
- Каталог товаров с актуальными ценами
- Динамическое отображение цен в рублях по актуальному курсу (интеграция с внешним API)
- Корзина покупок и оформление заказов
- Автоматическое списание товара со склада при создании заказа (триггеры БД)
- Просмотр истории заказов
- Разграничение ролей (User / Admin)

## Как запустить локально

### Предварительные требования
- Node.js 18+
- PostgreSQL 14+

# Backend/Frontend
```bash
cd server
npm install

# Создайте файл .env и добавьте:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ecommerce_db
# JWT_SECRET=super_secret_hexlet_practice_key_2026
# PORT=5000

# Выполните миграции базы данных
psql -U postgres -d ecommerce_db -f init.sql

npm run dev

cd client
npm install
npm run dev


# Деплой
Frontend: [https://ecommerce-practice-seven.vercel.app/]
Backend:  [https://techstore-backend-8m5t.onrender.com]

#Тестовые данные
User:
login: test@mail.ru
password: password123