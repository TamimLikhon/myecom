# Memory

## Project Overview

**Ecomore** — An e-commerce platform for everyday products, built with Next.js and Express.js.

- **Frontend**: Next.js 16.2.9 + React 19 + TypeScript + Tailwind CSS v4 + DaisyUI v5
- **Backend (Express)**: Separate Express.js server in `/server` handling product CRUD and JWT-based auth
- **Next.js API Routes**: NextAuth (Google OAuth) at `app/api/auth/[...nextauth]/` and user upsert at `app/api/user/`
- **Server Actions**: Category &  (product) CRUD via `actions/` directory, used by admin panel forms
- **Two Auth Systems**: NextAuth (Google OAuth, used by frontend/middleware) and Express JWT auth (signup/signin/signout cookies)
- **Database**: MongoDB via Mongoose, with models in both the server (`server/models/`) and imported from `@/models/` aliased to server models
- **File Uploads**: Cloudflare R2 via `lib/fileUploader.ts` (currently commented out — upload logic commented)
- **Rich Text**: TipTap editor used only in admin "Add Product" form (product creation)

See `README.md` for basic project info and `package.json` for available npm/pnpm commands.

## Code Style Guidelines

- Use descriptive variable names
- Follow existing patterns in the codebase
- Extract complex conditions into meaningful boolean variables
- Use 'use server' directive for Server Actions
- Use 'use client' directive for client components
- Prefer async/await over promise chains
- Use Joi for form validation in server actions

## Architecture Notes

### Frontend Architecture (Next.js App Router)

**app/ Directory:**

papp/
├── page.tsx                    # Home page — hero section + RecentProducts grid, fetches from Express API
├── layout.tsx                  # Root layout: Geist fonts, "Ecomore" OG metadata, NextAuthProvider + Navbar
├── loading.tsx                 # Global loading state
├── globals.css                 # Tailwind v4 global styles
├── Providers.tsx               # NextAuth SessionProvider client wrapper
├── api/
│   ├── auth/[...nextauth]/route.js  # NextAuth config: Google provider, user upsert via /api/user, JWT/session callbacks
│   └── user/route.js           # POST — upserts user (name, email, image) into MongoDB, returns _id + role
├── admin-controls/             # Admin dashboard (protected by middleware.ts)
│   ├── page.tsx               # Admin main — links to Manage Admins (superAdmin only), Categories, Posts
│   ├── products/               # Product management (fetches from Express API, not server actions)
│   │   ├── page.tsx           # Infinite-scroll product list, fetches /api/allProducts?page=N
│   │   ├── add-new/page.tsx   # "Create Product" form — uses TipTap, addProductsAction server action, categories checkboxes
│   │   ├── update/[productId]/   # Edit product — fetches via Express /api/singleProduct, PUT via /api/updateProduct
│   │   └── delete/[productId]/   # Delete product — deleteProductsAction, superAdmin only
│   ├── categories/            # Category CRUD (uses Server Actions from actions/)
│   │   ├── page.tsx           # List categories via fetchAllCategoryAction
│   │   ├── add-new/page.tsx   # Create category form → createCategoryAction
│   │   ├── update/[categoryId]/  # Edit category → updateCategoryAction
│   │   └── delete/[categoryId]/  # Delete category → deleteCategoryAction, superAdmin only
│   └── admin-create-delete/   # Manage admin users — createAdminAction (role: admin/superAdmin), deleteAdminAction
├── products/                  # Public product browsing
│   ├── [slug]/page.tsx       # Single product detail — image, title, price, description, CartComponent + CompareComponent
│   ├── offers/page.tsx       # Offers page — currently returns null (placeholder)
│   └── trending/page.tsx     # Trending page — currently returns null (placeholder)
├── compare/                   # Product comparison (up to 4 products side-by-side)
│   ├── page.tsx              # Compare grid — fetches GET /api/compare, renders product cards with Remove button
│   └── [slug]/page.tsx       # Auto-adds product from URL slug then shows compare grid
├── categorized/page.tsx       # Products grouped by category, fetches /api/categorizedProducts
├── profile/page.tsx           # User profile with Cart/Orders tabs + signout
├── privacy/                   # Privacy policy (placeholder route)
└── terms-of-service/         # Terms (placeholder route)

**components/ (24 files):**

| Component           | Purpose                                                                      |
| ------------------- | ---------------------------------------------------------------------------- |
| Navbar.tsx          | Sticky nav with desktop menu + mobile drawer (DaisyUI). Branded "PulseTimes" |
| ProductCard.jsx     | Card for products (thumbnail, name, views, Edit/Delete in admin)             |
| ProductsCard.tsx    | Card for Express-sourced products (imageUrl[0], title, Edit/Delete)          |
| RecentProducts.tsx  | Grid of ProductCard items (used on home page)                                |
| CategoryCard.tsx    | Category display card                                                        |
| CompareComponent.tsx| "Add to Compare" / "Remove from Compare" toggle button, enforces max 4 products |
| CartComponent.tsx   | "Add to Cart" button with quantity input, calls POST /api/cart/add           |
| TipTap.tsx          | Rich text editor (TipTap + StarterKit + Underline)                           |
| Toolbar.tsx         | TipTap formatting toolbar                                                    |
| Input.tsx           | Reusable input with label                                                    |
| FileInput.tsx       | File upload input (image preview, JPEG/PNG validation)                       |
| Select.tsx          | Reusable select dropdown                                                     |
| Textarea.tsx        | Reusable textarea                                                            |
| SubmitButton.tsx    | Form submit button with loading state                                        |
| DeleteConfirmer.tsx | Delete confirmation modal                                                    |
| MsgShower.tsx       | Message/toast display                                                        |
| ScrollMsg.tsx       | Sticky bottom scroll message banner                                          |
| SigninBtn.tsx       | Google Sign-In button (next-auth signIn)                                     |
| MenuItem.tsx        | Navigation menu item with icon                                               |
| Loader.tsx          | Loading spinner                                                              |
| NoDataComponent.tsx | Empty state display                                                          |
| CustomerOrder.tsx   | Order display in profile                                                     |
| CustomerCart.tsx    | Cart display in profile                                                      |
| styles.css          | Component-level styles                                                       |

**actions/ (3 files):**

| Action File        | Purpose                                                                                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| productActions.js  | CRUD (actually products) — addNewProductAction, updateProductAction, deleteProductAction, fetchProductAction. Uses Joi validation, Cloudflare R2 upload, slug generation |
| categoryActions.js | Category CRUD — createCategoryAction, updateCategoryAction, deleteCategoryAction, fetchAllCategoryAction, fetchCategoryAction. Uses Joi, Cloudflare R2                   |
| adminActions.js    | Admin user management — createAdminAction (upserts user role), deleteAdminAction (demotes to 'user'), fetchAdminAction                                                   |

**lib/ (2 files):**

- `fileUploader.ts` — Cloudflare R2/Cloudinary upload logic (currently fully commented out)
- `formatTime.ts` — Date formatting utility

**Critical missing file:** `lib/mongodb.ts` — imported by all server actions but does **not** exist on disk. A `connectMongoDB` function must be created.

**middleware.ts:** Protects `/admin-controls/*` — redirects to `/` if session role is not 'admin' or 'superAdmin'.

**next-auth.d.ts:** Extends session user with `role` and `mongoId` fields.

### Backend Architecture (Express.js)

**Location**: `/server/` — separate Node.js app (has its own package.json, npm, models)

```
server/
├── index.js                  # Express app — helmet, cors, cookie-parser, mongoose connection, mounts all routers
├── routers/
│   ├── authRouter.js         # /api/auth/signup, signin, signout, send-verification-code, verify-verification-code, change-password, send-forgot-password-code, verify-forgot-password-code
│   ├── productsRouter.js     # /api/products/all-products, /:id (GET), create-product (POST), update-product/:id (PUT), delete-product/:id (DELETE)
│   ├── categoryRouter.js     # /api/categories — CRUD for product categories
│   ├── cartRouter.js         # /api/cart/add (POST), / (GET), /:id (PUT), /:id (DELETE) — user shopping cart
│   ├── compareRouter.js      # /api/compare/add (POST), / (GET), /:productId (DELETE) — product comparison (max 4)
│   ├── inventoryRouter.js    # /api/inventory — product inventory tracking
│   ├── salesRouter.js        # /api/sales — sales data
│   └── revenueRouter.js      # /api/revenue — revenue analytics
├── controllers/
│   ├── authController.js     # signup (hash password, create user), signin (verify password, sign JWT, set cookie), signout (clear cookie)
│   ├── productsController.js # getAllProducts, singleProduct, createProduct, updateProduct, deleteProduct. Uses Joi validation
│   ├── categoryController.js # Category CRUD handlers
│   ├── cartController.js     # addToCart, getCart, updateCartItem, removeCartItem — mirrors compare pattern
│   ├── compareController.js  # addToCompare (validates product, enforces max 4, no duplicates), getCompare (populated), removeFromCompare
│   ├── inventoryController.js
│   ├── revenueController.js
│   └── salesController.js
├── middlewares/
│   ├── identification.js     # JWT verification — reads Bearer token from header or cookie, attaches req.user
│   └── validator.js          # Joi schemas: createPostSchema (title, description, userId, category, imageUrl, price)
└── models/
    ├── productsModel.js      # Product schema: title, description, category (ref Category), price, imageUrl (Array), timestamps
    ├── cartModel.js          # Cart schema: userId (ref User), productId (ref Product), quantity, timestamps
    ├── compareModel.js       # Compare schema: userId (ref User), productIds (Array ref Product), timestamps
    ├── categoryModel.js      # Category schema: name, description, imageUrl
    ├── inventoryModel.js     # Inventory tracking
    ├── salesModel.js         # Sales records
    └── usersModel.js         # User schema: name, email (unique), imageUrl, role (user/moderator/admin), location, phone, address, region, profileCompleted, timestamps
```

### Authentication Flow

**Frontend (NextAuth + Google OAuth):**

1. User signs in with Google via `SigninBtn` → NextAuth route handler
2. Google provider configured in `app/api/auth/[...nextauth]/route.js`
3. `signIn` callback: POSTs user data to `/api/user` (creates or updates user in MongoDB, returns `_id` + `role`)
4. `jwt` callback: Stores `mongoId` and `role` in JWT token
5. `session` callback: Copies `mongoId` and `role` from token to session
6. `middleware.ts`: Checks token role for `/admin-controls/*` access

**Backend (Express JWT):**

- Separate auth system with email/password signup/signin
- JWT signed with `TOKEN_SECRET`, sent as HTTP-only cookie
- `identifier` middleware verifies JWT and attaches `req.user`
- Not currently integrated with NextAuth — operates independently

### Dual Product Data Systems

The app has two parallel product data flows:

1. **Express API products** (`server/models/productsModel.js` — "Product" schema with title, description, price, imageUrl array, category, userId)
2. **Server Action  products** (imported from `@/models/ProductsModel` in actions, uses Cloudflare R2 for file uploads, TipTap editor)

The admin panel's "Add Product" page uses Server Actions (addProductssAction), but the product listing and single-product update use the Express API. These may be pointing to different MongoDB collections.

### Environment Variables

```
# Next.js
NEXT_PUBLIC_URL              # App URL (used as base for API calls)
NEXTAUTH_URL                 # (derived from NEXT_PUBLIC_URL or defaults)
NEXTAUTH_SECRET              # NextAuth secret
MONGODB_URI                  # MongoDB connection string
GOOGLE_CLIENT_ID             # Google OAuth client ID
GOOGLE_CLIENT_SECRET         # Google OAuth client secret

# Cloudflare R2 (for file uploads — fileUploader.ts)
CLOUDFLARE_R2_BUCKET
CLOUDFLARE_R2_API_TOKEN
CLOUDFLARE_R2_ACCESS_KEY_ID
CLOUDFLARE_R2_SECRET_ACCESS_KEY
NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_URL

# Express server (.env in /server)
PORT                          # Express server port
MONGODB_URI                   # Same MongoDB
TOKEN_SECRET                  # JWT signing secret
JWT_SECRET                    # Another JWT secret
```

### Known Issues / Incomplete Areas

- **`lib/mongodb.ts` is MISSING** — imported by all server actions but file does not exist. This needs to be created.
- `fileUploader.ts` — upload logic fully commented out, needs implementation.
- `app/products/offers/`, `app/products/trending/` — still return `null` (placeholders).
- Two separate auth systems (NextAuth + Express JWT) are not integrated.
- Dual product data flows (Server Actions vs Express API) likely write to different collections.
- Navbar branding says "PulseTimes" but metadata says "Ecomore".

## Common Workflows

### Development

```bash
npm run dev          # Start Next.js dev server (default port 3000)
npm run build        # Production build
npm run lint         # ESLint
cd server && node index.js  # Start Express backend
```

### Adding Admin Users

1. User must sign in with Google first (auto-creates user record)
2. SuperAdmin goes to `/admin-controls/admin-create-delete`
3. Enter user email and select role (admin/superAdmin)
4. Uses `createAdminAction` (upserts role on existing user)

### Creating a Product (via Admin)

1. Navigate to `/admin-controls/products/add-new`
2. Fill: title, shortDescription, price, content (TipTap), categories (checkboxes), thumbnail
3. Form submits to `addProductsAction` — validates, uploads image to Cloudflare R2, generates slug, creates MongoDB document

### Managing Categories

1. Go to `/admin-controls/categories`
2. CRUD via Server Actions (`categoryActions.js`)
3. Image uploads via Cloudflare R2

### Authentication Checks

- **Client-side**: `useSession()` hook from next-auth/react
- **Server-side (Next.js middleware)**: `getToken()` in middleware.ts
- **Server-side (Express)**: `identifier` middleware verifies JWT from cookie/header
- **Protected Routes**: Middleware redirects non-admins from `/admin-controls/*`
- **superAdmin-only**: Delete pages check `session.user.role !== 'superAdmin'` and redirect
