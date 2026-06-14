# Ecomore

An e-commerce platform for everyday products, built with Next.js and Express.js.

## Tech Stack

### Frontend

| Package | Purpose |
|---------|---------|
| [Next.js](https://nextjs.org/) 16 | React framework with App Router |
| [React](https://react.dev/) 19 | UI library |
| [TypeScript](https://www.typescriptlang.org/) 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com/) v4 | Utility-first CSS |
| [DaisyUI](https://daisyui.com/) v5 | Tailwind component library |
| [Mongoose](https://mongoosejs.com/) 9 | MongoDB ODM |
| [NextAuth](https://next-auth.js.org/) v4 | Google OAuth authentication |
| [Joi](https://joi.dev/) 18 | Schema validation |
| [TipTap](https://tiptap.dev/) v3 | Rich text editor |
| [React Icons](https://react-icons.github.io/) v5 | Icon library |
| [@aws-sdk/client-s3](https://www.npmjs.com/package/@aws-sdk/client-s3) v3 | Cloudflare R2 file uploads |
| [cloudflare](https://www.npmjs.com/package/cloudflare) v6 | Cloudflare SDK |

### Backend (Express)

| Package | Purpose |
|---------|---------|
| [Express](https://expressjs.com/) v5 | HTTP server |
| [Mongoose](https://mongoosejs.com/) 9 | MongoDB ODM |
| [Joi](https://joi.dev/) 18 | Schema validation |
| [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken) v9 | JWT auth tokens |
| [helmet](https://helmetjs.github.io/) v8 | Security headers |
| [cors](https://www.npmjs.com/package/cors) v2 | Cross-origin requests |
| [cookie-parser](https://www.npmjs.com/package/cookie-parser) v1 | Cookie handling |
| [@aws-sdk/client-s3](https://www.npmjs.com/package/@aws-sdk/client-s3) v3 | Cloudflare R2 file uploads |
| [cloudflare](https://www.npmjs.com/package/cloudflare) v6 | Cloudflare SDK |

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB instance
- Google OAuth credentials (for NextAuth)

### Frontend Setup

```bash
# Install dependencies
npm install

# Create .env.local with required variables
cp .env.example .env.local

# Start development server
npm run dev
```

### Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env with required variables
cp .env.example .env

# Start Express server
node index.js
```

### Environment Variables

**Frontend (`.env.local`)**

```
NEXT_PUBLIC_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000
MONGODB_URI=mongodb://localhost:27017/myecomm
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Cloudflare R2 (optional — for file uploads)
CLOUDFLARE_R2_BUCKET=
CLOUDFLARE_R2_API_TOKEN=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_URL=
```

**Backend (`server/.env`)**

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/myecomm
TOKEN_SECRET=your-jwt-token-secret
JWT_SECRET=your-jwt-secret
```

## Features

- **Product browsing** — Browse products by category, view product details
- **Product comparison** — Compare up to 4 products side-by-side
- **Shopping cart** — Add products with quantity, manage cart
- **Google sign-in** — OAuth authentication via NextAuth
- **Admin panel** — CRUD for products, categories, and admin users
- **Rich text editing** — TipTap editor for product descriptions
- **File uploads** — Cloudflare R2 for product images

## Project Structure

```
myecom/
├── app/                    # Next.js App Router pages
│   ├── admin-controls/     # Admin dashboard (protected)
│   ├── api/                # Next.js API routes (NextAuth, user upsert)
│   ├── compare/            # Product comparison pages
│   ├── products/           # Public product browsing
│   ├── categorized/        # Products by category
│   └── profile/            # User profile
├── components/             # Shared React components
├── actions/                # Server Actions (product, category, admin CRUD)
├── lib/                    # Utilities (file uploader, date formatting)
├── server/                 # Express.js backend
│   ├── controllers/        # Route handlers
│   ├── routers/            # Express routers
│   ├── models/             # Mongoose schemas
│   └── middlewares/        # Auth & validation middleware
└── public/                 # Static assets
```

## Scripts

```bash
# Frontend
npm run dev       # Start Next.js dev server (port 3000)
npm run build     # Production build
npm run lint      # ESLint
npm start         # Start production server

# Backend
cd server && node index.js   # Start Express server (port 5000)
```
