# Ecomore

**Everyday Products, Better Finds** — A full-stack e-commerce web application built with Next.js and Express.

## Tech Stack

**Frontend**
- Next.js 16 (App Router, RSC) + React 19 + TypeScript
- Tailwind CSS 4 + DaisyUI 5
- NextAuth (Google OAuth)
- TipTap rich-text editor

**Backend** (`/server`)
- Express 5 (ESM) + Mongoose 9 (MongoDB)
- JWT authentication (8h expiry)
- Cloudflare R2 file uploads (S3-compatible)
- Joi validation + Helmet security

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB instance (local or Atlas)
- Google OAuth credentials (for sign-in)
- Cloudflare R2 bucket (for image uploads)

### Environment Variables

Create a `.env` in the project root:

```
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<random-secret>
NEXT_PUBLIC_API_URL=http://localhost:4000
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
```

Create a `.env` in `/server`:

```
PORT=4000
FRONTEND_URL=http://localhost:3000
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
R2_ACCOUNT_ID=<cloudflare-account-id>
R2_ACCESS_KEY_ID=<r2-access-key>
R2_SECRET_ACCESS_KEY=<r2-secret-key>
R2_BUCKET_NAME=<r2-bucket-name>
R2_PUBLIC_URL=<r2-public-url>
```

### Installation

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install
```

### Running Locally

```bash
# Start the backend (from /server)
npm start

# Start the frontend (from project root)
npm run dev
```

The frontend runs at `http://localhost:3000` and the API at `http://localhost:4000`.

## Project Structure

```
/app                  Next.js App Router pages
  products/           Public storefront (list, detail, category, offers, trending)
  add-to-cart/        Cart flow
  compare/            Product comparison
  profile/            User profile
  admin-controls/     Admin dashboard (gated)
  moderator-controls/ Moderator dashboard (gated)
  superadmin-controls/Superadmin dashboard (gated)
/components           React components (~43)
/lib                  Shared utilities (apiFetch, formatting)
/server               Express 5 API
  routers/            13 route modules
  controllers/        Request handlers
  models/             Mongoose schemas
  middlewares/        Auth & role guards
  utils/              JWT helpers, file upload
```

## Architecture

**Authentication** — Dual JWT flow: NextAuth handles Google OAuth on the client, then exchanges the session for an Express JWT (`session.user.expressToken`) sent as `Authorization: Bearer` on every API call via `apiFetch` in `lib/api.ts`.

**Role Model** — `user` | `moderator` | `admin` | `superadmin`. Roles are set on first Google login and only escalated on subsequent logins. Protected routes are enforced at both the Next.js middleware (`proxy.ts`) and Express middleware layers.

**Image Hosting** — Product images are uploaded to Cloudflare R2 via `@aws-sdk/client-s3`.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `cd server && npm start` | Start Express API |

## License

Private project.
