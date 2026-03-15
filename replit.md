# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Luxora by Sansa Feel — a complete premium e-commerce webapp.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5 (for health endpoint only — Firebase is the primary backend)
- **Database**: Firebase Firestore (primary), PostgreSQL + Drizzle ORM (available but unused by Luxora)
- **Auth**: Firebase Authentication (Google Sign-In only)
- **Storage**: Firebase Storage (product images/videos)
- **Payments**: Razorpay (browser checkout.js — advance payment only, no COD)
- **Frontend**: React + Vite + TailwindCSS v4 + Framer Motion
- **Validation**: Zod
- **API codegen**: Orval (from OpenAPI spec)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── luxora/              # Main e-commerce app (Luxora by Sansa Feel)
│   │   ├── src/
│   │   │   ├── context/     # AuthContext, CartContext
│   │   │   ├── lib/         # firebase.ts, firestore.ts, types.ts, seedProducts.ts
│   │   │   ├── components/  # Navbar, ProductCard, ProductSkeleton
│   │   │   └── pages/       # SplashPage, LoginPage, HomePage, ProductsPage,
│   │   │                    # ProductDetailPage, CartPage, FavoritesPage,
│   │   │                    # CheckoutPage, OrdersPage, AdminPage
│   │   └── public/          # luxora-logo.png
│   └── api-server/          # Express API (health endpoint)
├── lib/                     # Shared libraries
│   ├── api-spec/            # OpenAPI spec + codegen
│   ├── api-client-react/    # Generated React Query hooks
│   ├── api-zod/             # Generated Zod schemas
│   └── db/                  # Drizzle ORM (not used by Luxora)
└── scripts/                 # Utility scripts
```

## Luxora Features

1. **Splash Page** — luxury animated splash screen shown once per session
2. **Auth** — Google Sign-In via Firebase; user profile auto-created in Firestore
3. **Homepage** — hero banner, category strip, trending/new arrivals, personalized recommendations
4. **Products Page** — search, category filter, price filter, sort, skeleton loading
5. **Product Detail** — image gallery, ratings, add to cart, buy now, favorites
6. **Cart** — persistent in Firestore, qty management, remove, order summary
7. **Favorites** — persisted in Firestore, cross-device
8. **Checkout** — shipping form + Razorpay payment gateway (advance only, no COD)
9. **Orders** — user order history
10. **Admin Panel** — UID-gated; add/edit/delete products with image upload, view orders & users

## Firebase Collections

- `users` — uid, name, email, photoURL, cart, favorites, searchHistory
- `products` — productId, name, description, category, images, videos, price, stock, rating, razorpayLink, trending, isNew, tags, createdAt, updatedAt
- `orders` — orderId, userId, products, totalAmount, paymentStatus, paymentMethod, paymentId, shippingInfo, createdAt

## Environment Secrets

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_RAZORPAY_KEY_ID`
- `VITE_ADMIN_UID` — the Firebase UID of the admin user

## Firebase Setup Required

In the Firebase Console, you must:
1. **Enable Google Authentication** — Authentication → Sign-in method → Google → Enable
2. **Create Firestore Database** — Firestore Database → Create database (production mode)
3. **Set Firestore Rules** — allow read for products, authenticated writes for users/orders
4. **Enable Firebase Storage** — Storage → Get Started
5. **Add authorized domain** — Authentication → Settings → Authorized domains → add your Replit domain

## Sample Data

8 sample luxury products are auto-seeded on first load via `seedProducts.ts`.
Admin can add/edit/delete products through the Admin Panel.

## Design

- Black luxury theme with amber/gold accents
- Framer Motion animations throughout
- Fully responsive (mobile + tablet + desktop)
- PWA-ready architecture
