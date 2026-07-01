# Kofi Co. – Customer Online Ordering System

A modern customer-facing café/restaurant online ordering web application built with React.js, Vite, Tailwind CSS, Axios, and REST API integration. The system allows customers to browse menu items, manage cart, apply coupons, place delivery orders, make online payments, and track order status.

---



## GitHub Repository

```text
https://github.com/fatema-alt/KofiCo-Customer-OnlineOrderingSystem
```

---

## Project Overview

Kofi Co. is a responsive café/restaurant online ordering platform designed for customers. It provides a smooth ordering experience with menu browsing, category filtering, cart management, coupon validation, checkout, customer authentication, profile management, online payment flow, and order tracking.

This frontend application is connected with backend REST APIs and is suitable for café, restaurant, fast food, or cloud kitchen businesses.

---

## Features

- Responsive customer-facing restaurant/café website
- Home page with modern café branding and popular menu items
- Dynamic menu item loading from REST API
- Menu search and category filtering
- Cart management with add, remove, quantity update, and subtotal calculation
- Cart persistence using local storage
- Customer registration and login
- Token-based authentication handling
- Customer profile view and update
- Checkout with delivery details and order note
- Coupon listing and coupon validation
- First-order coupon support
- Delivery charge and discount calculation
- Cash on delivery and SSLCommerz online payment flow
- Customer order history
- Real-time order status tracking with automatic refresh
- Payment success and failure handling
- AI menu assistant for item and combo recommendations
- Toast notifications and smooth user experience
- Mobile-friendly premium café-themed UI

---

## Technologies Used

### Frontend

- React.js
- Vite
- Tailwind CSS
- JavaScript
- React Router DOM
- Axios
- React Hot Toast
- Swiper.js
- Lucide React
- Font Awesome

### API / Integration

- REST API
- Bearer Token Authentication
- SSLCommerz Payment Flow
- Local Storage

---

## Project Structure

```text
kofi-customer-frontend/
├── public/
├── src/
│   ├── api/
│   │   └── axios.js
│   ├── assets/
│   ├── components/
│   │   ├── AiMenuAssistant.jsx
│   │   ├── CouponShowcase.jsx
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   └── ScrollToTop.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── CartContext.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Menu.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── Orders.jsx
│   │   ├── Profile.jsx
│   │   ├── SignIn.jsx
│   │   ├── SignUp.jsx
│   │   ├── OurStory.jsx
│   │   └── PaymentFail.jsx
│   ├── utils/
│   │   └── imageUrl.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── vite.config.js
└── README.md
```

---

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/fatema-alt/KofiCo-Customer-OnlineOrderingSystem
cd KofiCo-Customer-OnlineOrderingSystem
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure backend API

The project uses Vite proxy for API requests.

In `vite.config.js`, update the backend URL if needed:

```js
server: {
  proxy: {
    "/api": {
      target: "http://localhost:8080",
      changeOrigin: true,
      secure: false,
    },
    "/uploads": {
      target: "http://localhost:8080",
      changeOrigin: true,
      secure: false,
    },
  },
}
```

For production deployment, update the API base URL according to your live backend configuration.

### 4. Run the development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

### 6. Preview production build

```bash
npm run preview
```

---

## Important API Endpoints Used

```text
GET    /api/menu-items
POST   /api/customers/login
POST   /api/customers/register
GET    /api/customers/profile
PUT    /api/customers/profile
GET    /api/coupons
GET    /api/coupons/validate/{code}
POST   /api/orders
GET    /api/customer/orders/{customerId}
POST   /api/payment/sslcommerz/initiate
```

---

## Screenshots

Add project screenshots inside a `screenshots/` folder and update the links below.

```text
screenshots/home.png
screenshots/menu.png
screenshots/cart.png
screenshots/checkout.png
screenshots/orders.png
screenshots/ai-assistant.png
```

Example:

```md
![Home Page](screenshots/home.png)
![Menu Page](screenshots/menu.png)
![Checkout Page](screenshots/checkout.png)
```

---

## Author

**Fatema Yesmin**  
GitHub: https://github.com/fatema-alt
