# FoodZone — MERN Food Ordering Website

This version converts the original static FoodZone website into a responsive MERN application.

## Stack
- MongoDB + Mongoose
- Express.js REST API
- React + Vite
- Node.js
- JWT authentication
- Responsive CSS (no CSS framework)

## Features
- Responsive home/menu page
- Burger, pizza, fries and drinks catalogue
- Search and category filters
- Login / registration
- MongoDB-backed products, users and orders
- Cart and wishlist
- Quantity controls
- Checkout with COD / UPI / demo card option
- Order creation with unique order ID
- Live order tracking UI
- Dark mode
- Mobile navigation
- Error handling and loading states

## 1. Requirements
Node.js 18+ and MongoDB (local or MongoDB Atlas).

## 2. Configure backend
Copy `server/.env.example` to `server/.env`.

Example:
MONGO_URI=mongodb://127.0.0.1:27017/foodzone
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000
CLIENT_URL=http://localhost:5173

## 3. Install
From this folder:
```bash
npm install
npm run install-all
```

## 4. Run
```bash
npm run dev
```

Frontend: http://localhost:5173
Backend: http://localhost:5000

On first server start, the API seeds the menu into MongoDB if the products collection is empty.

## MongoDB Atlas
Use your Atlas connection string in `MONGO_URI`. Replace `<password>` with the real database user's password and allow your development IP in Atlas Network Access.

## Production build
```bash
npm --prefix client run build
npm --prefix server start
```

The Express server can also serve `client/dist` when `NODE_ENV=production`.
