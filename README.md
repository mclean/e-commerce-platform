# StoreFront - E-Commerce Platform

A modern, full-stack e-commerce platform built with Next.js 15, TypeScript, Stripe, PostgreSQL, and Tailwind CSS v4.

## Features

- **Product Catalog** - Browse products by category with filtering and sorting
- **Product Detail Pages** - Image galleries, stock indicators, related products
- **Shopping Cart** - Client-side cart with localStorage persistence
- **Stripe Checkout** - Secure payment processing with Stripe Checkout Sessions
- **Server Components** - Data fetching on the server for fast page loads
- **Dark Theme** - Modern dark commerce UI with Tailwind CSS v4
- **Responsive Design** - Mobile-first layout with adaptive navigation
- **Prisma ORM** - Type-safe database access with PostgreSQL
- **Price Validation** - Server-side price verification to prevent manipulation
- **Inventory Tracking** - Stock checks before checkout

## Tech Stack

| Layer      | Technology                         |
| ---------- | ---------------------------------- |
| Framework  | Next.js 15 (App Router)            |
| Language   | TypeScript                         |
| Database   | PostgreSQL via Prisma ORM          |
| Payments   | Stripe Checkout                    |
| Styling    | Tailwind CSS v4                    |
| Runtime    | Node.js 20+                        |

## Getting Started

### Prerequisites

- Node.js 20.9+
- PostgreSQL database
- Stripe account (test keys are fine)

### Setup

1. **Clone and install dependencies**

   ```bash
   cd e-commerce-platform
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Edit `.env` with your database URL and Stripe keys.

3. **Set up the database**

   ```bash
   npx prisma db push
   ```

4. **Start the development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

### Seeding the Database

To add sample products, create a seed script at `prisma/seed.ts` and run:

```bash
npm run db:seed
```

### Stripe Webhook (optional, for order fulfillment)

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout with nav, footer, providers
│   ├── page.tsx            # Homepage with hero + featured products
│   ├── globals.css         # Tailwind imports + dark theme
│   ├── products/
│   │   ├── page.tsx        # Product listing with filters
│   │   └── [id]/
│   │       ├── page.tsx    # Product detail page
│   │       └── AddToCartButton.tsx
│   ├── cart/
│   │   └── page.tsx        # Shopping cart
│   └── api/
│       └── checkout/
│           └── route.ts    # Stripe checkout session creation
├── components/
│   ├── CartProvider.tsx    # Cart context (client component)
│   ├── Navbar.tsx          # Navigation with cart count
│   └── ProductCard.tsx     # Product card component
└── lib/
    ├── db.ts               # Prisma client singleton
    └── stripe.ts           # Stripe initialization + helpers
```

## Database Schema

- **User** - Authentication and profile
- **Address** - Shipping addresses
- **Category** - Product categories with slugs
- **Product** - Products with pricing, inventory, images, SKU
- **Order** - Orders linked to Stripe sessions
- **OrderItem** - Line items with price-at-purchase snapshot

## License

MIT
