# Memory

## Project Overview
**myecom** (branded **Ecomore** — "Everyday Products, Better Finds") is a full‑stack e‑commerce web application.

- `/app` — **Next.js 16** frontend (App Router, React 19, TypeScript, Tailwind CSS 4 + DaisyUI 5)
- `/server` — **Express 5** backend API (ESM, MongoDB via Mongoose, JWT auth, Cloudflare R2 uploads via AWS SDK, Joi validation)
- Authentication is split: **NextAuth** handles the Google OAuth sign‑in UI on the client; the resulting JWT is exchanged with the Express backend which issues its own **`jsonwebtoken`** (8h expiry) stored on the NextAuth session as `session.user.expressToken` and sent back as `Authorization: Bearer <token>` via `lib/api.ts` → `apiFetch`.
- Routing guards: `proxy.ts` (Next.js middleware) protects `/admin-controls`, `/moderator-controls`, `/superadmin-controls`; Express `middlewares/identification.js` + `checkadmin.js` / `checkModerator.js` / `checksuperAdmin.js` guard backend routes.

See `package.json` for npm scripts and `server/package.json` for the backend scripts.

## Tech Stack
**Frontend**
- Next.js `16.2.9` (App Router, RSC) · React `19.2.4` · TypeScript `5`
- Tailwind CSS `4` (`@tailwindcss/postcss`) + DaisyUI `5`
- NextAuth `4.24.14` (Google provider, JWT session)
- TipTap `3.26` rich‑text editor (product descriptions)
- jsPDF + jspdf‑autotable (invoice generation)
- react‑icons

**Backend** (`/server`, runs as a separate Node process — see `server/package.json`)
- Express `5.2.1` · Mongoose `9.7` · Helmet · CORS · cookie‑parser
- jsonwebtoken `9.0.3` (8h tokens) · Joi `18.2.1` (validation) · Multer (uploads)
- Cloudflare R2 via `@aws-sdk/client-s3` (S3‑compatible) + `cloudflare` SDK

## Directory Map
```
/app                    Next.js App Router
  layout.tsx            Root layout — wraps <NextAuthProvider><Navbar/>{children}
  Providers.tsx         'use client' SessionProvider wrapper
  page.tsx              Home page
  api/auth/             NextAuth route handler
  products/             Public storefront (list, [slug], category/, offers/, trending/)
  add-to-cart/          Cart flow
  compare/              Product comparison
  profile/              User profile
  admin-controls/       Admin dashboard (gated)
  moderator-controls/   Moderator dashboard (gated)
  superadmin-controls/  Superadmin dashboard (gated)
  privacy/, terms-of-service/, warrenty-policy/   Static pages

/components             ~43 React components (see Component Catalog below)
/lib
  api.ts                apiFetch<T>() — single fetch wrapper to the Express API
                       (attaches Bearer token, JSON headers, credentials: 'include')
  formatTime.ts         Date formatting helpers

/server                 Express 5 API (ESM)
  index.js              App bootstrap — CORS, helmet, cookie-parser, mongo connect, mounts routers
  routers/              13 routers (auth, products, categories, subcategories, cart,
                        compare, trending, admin, inventory, offers, sales, revenue, upload)
  controllers/          One controller per router
  models/               Mongoose models — users, cart, category, subcategory, compare,
                        inventory, offer, sales
  middlewares/
    identification.js   JWT verify (Authorization header OR 'Authorization' cookie)
    checkadmin.js, checkModerator.js, checksuperAdmin.js   Role gates
  utils/
    jwtSecret.js        getJwtSecret() — reads from env / secret store
    FileUpload.js       Multer + R2 upload helper
```

## Code Style Guidelines
- Use descriptive variable names
- Follow existing patterns in the codebase
- Extract complex conditions into meaningful boolean variables
- Frontend uses **TypeScript** with strict types; backend uses **ESM JavaScript** (`.js` imports with `.js` extensions, `import X from './y.js'`).
- Components that use hooks, NextAuth `useSession`, browser APIs, or event handlers must start with `"use client";` at the top — keep server components as the default.
- Path alias: import from `@/components/...`, `@/lib/...` (resolves to project root).
- All API calls from the client must go through `apiFetch` in `lib/api.ts` so the Express JWT is attached automatically. Never call `fetch(process.env.NEXT_PUBLIC_API_URL + ...)` directly.
- Server uses an `{ success: boolean, data?, message? }` response envelope — match it in new endpoints.

## Architecture Notes
- **Dual JWT flow**: NextAuth issues a session JWT for the Next.js layer (read by `proxy.ts` and `next-auth.d.ts` Session type). `lib/api.ts → apiFetch` attaches `session.user.expressToken` as `Authorization: Bearer …` to every Express call. `server/middlewares/identification.js` verifies it with the same secret pulled from `server/utils/jwtSecret.js`.
- **Role model** (defined in `server/models/usersModel.js`): `enum: ['user', 'moderator', 'admin', 'superadmin']`. Role is set on first Google login from the OAuth profile and only escalated (never downgraded) on subsequent logins — see `server/controllers/authController.js → googleAuth`.
- **Session shape** (see `next-auth.d.ts`): `session.user` includes `role`, `mongoId?`, `expressToken?`. Use these in the UI for conditional rendering instead of re‑fetching the user.
- **Route protection layers**:
  1. `proxy.ts` matcher redirects unauthorized roles away from `/admin-controls`, `/moderator-controls`, `/superadmin-controls` at the edge.
  2. Express `identification` middleware blocks unauthenticated requests.
  3. `checkadmin` / `checkModerator` / `checksuperAdmin` middleware enforce role on backend mutations.
- **Image hosting**: Cloudflare R2 bucket at `pub-4b5e3034f44b4c28a6dde015c3c459ff.r2.dev` — already whitelisted in `next.config.ts` `images.remotePatterns`. Google profile pics (`lh3.googleusercontent.com`) are also allowed. Add new hosts there before using them in `next/image`.
- **CORS**: `server/index.js` allows `process.env.FRONTEND_URL` (default `http://localhost:3000`) with `credentials: true`. Keep these in sync in prod.
- **Validation**: Use Joi schemas inside controllers for request body/query validation (see existing controllers for the pattern).

## Component Catalog (`/components`)
**Shared UI primitives**: `Input.tsx`, `Textarea.tsx`, `Select.tsx`, `SubmitButton.tsx`, `FileInput.tsx`, `Loader.tsx`, `MsgShower.tsx`, `DeleteConfirmer.tsx`, `NoDataComponent.tsx`, `ScrollMsg.tsx`, `SigninBtn.tsx`, `styles.css`

**Layout / nav**: `Navbar.tsx`, `MenuItem.tsx`, `AdminSidePanel.tsx`

**Storefront**: `ProductCard.tsx`, `ProductDetailClient.tsx`, `ProductSearchSidebar.tsx`, `RecentProducts.tsx`, `OfferCard.tsx`, `CategoryCard.tsx`, `SubCategoryCard.tsx`, `VariantCard.tsx`, `VariantSelector.tsx`, `VariantEditor.tsx`, `SpecificationsTable.tsx`, `SpecificationsEditor.tsx`, `TipTap.tsx`, `Toolbar.tsx`

**Customer flows**: `CartComponent.tsx`, `CustomerCart.tsx`, `CustomerOrder.tsx`, `CompareComponent.tsx`

**Admin CRUD forms** (used in `/admin-controls`): `CreateCategory.tsx`, `UpdateCategory.tsx`, `DeleteCateogry.tsx`, `CreateSubCategory.tsx`, `UpdateSubCategory.tsx`, `DeleteSubCategory.tsx`, `CreateOffer.tsx`, `UpdateOffer.tsx`, `DeleteOffer.tsx`

**Other**: `InvoiceComponent.tsx` (jsPDF + autotable invoice rendering)

> Note: `components/DeleteCateogry.tsx` is intentionally misspelled — preserve the existing filename when editing.

## Common Workflows
- **Install all deps (both projects)**: `npm install` in repo root **and** `cd server && npm install`.
- **Run dev (frontend)**: `npm run dev` from repo root → `http://localhost:3000`.
- **Run dev (backend)**: `cd server && npm start` (currently `node index.js`; consider `node --watch index.js` or `tsx watch` for hot reload).
- **Lint**: `npm run lint` (Next/TS ESLint config in `eslint.config.mjs`).
- **Build**: `npm run build` then `npm run start`.
- **Env files**: `/server/.env` (Mongo, JWT secret, R2 creds, Cloudflare, FRONTEND_URL, PORT) and root `/.env` (`NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_API_URL`, Google OAuth creds). Never commit either.
- **Adding a new Express resource**: create `model` → `controller` → `router` → mount in `server/index.js` → mirror an `apiFetch` call from a client component.
- **Adding a new protected page**: create under `app/<role>-controls/...` and ensure `proxy.ts` matcher covers the path.
- **Debugging auth**: check `proxy.ts` for redirect loops, `server/middlewares/identification.js` for token parsing, and `lib/api.ts` to confirm the `Authorization` header is being attached.