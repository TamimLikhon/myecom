# Convert Server Actions to Express API Fetching

## Goal
Replace all MongoDB-direct server actions in `/actions/` with client-side `fetch()` calls to the Express backend (`/server/`). The Express server already has controllers and routers for most domains — only minor gaps need filling.

---

## 1. Express Server — Fill API Gaps

### 1.1 Admin User Management (NEW Route)
No Express route exists for admin user CRUD. The frontend at `admin-controls/admin-create-delete/` uses `createAdminAction`, `deleteAdminAction`, `fetchAdminAction`.
**Action**: Create `server/routers/adminRouter.js` + controller methods:
- `GET /api/admin` — list all users with role=admin (fetchAdminAction)
- `PUT /api/admin/update-role` — upsert a user's role to admin/superAdmin (createAdminAction)
- `PUT /api/admin/demote` — demote admin back to user (deleteAdminAction)
- Protect with `identifier` + `requireSuperAdmin` middleware

### 1.2 Batch Checkout (Enhance salesController)
`salesActions.js` has `saleProductAction` which batch-creates sales with a transactionId and decrements inventory in a loop. Express `salesController.createSale` handles single items only.
**Action**: Add `POST /api/sales/batch-checkout` to `salesRouter` — accepts array of items, creates transactionId, loops through each (validates stock, creates sale, decrements inventory).

### 1.3 Transaction-based Sales Query (Enhance)
`salesActions.js` has `fetchSalesByTransactionAction` which queries sales by transactionId.
**Action**: Add `GET /api/sales/transaction/:transactionId` to `salesRouter`.

### 1.4 Inventory Search (Enhance)
`salesActions.js` has `searchInventoryAction` which searches inventory by productName.
**Action**: Add `GET /api/inventory/search?q=query` to `inventoryRouter`.

### 1.5 Dashboard Stats (Existing — just verify)
`superadminAction.fetchDashboardStatsAction` mirrors `revenueController.getAllStats` exactly. Route already exists at `GET /api/revenue/` (protected by identifier + requireSuperAdmin).
**Action**: No server changes needed.

### 1.6 Image Upload Endpoint
Server actions call `uploadToR2()` directly. Need an Express route for file uploads.
**Action**: Create `POST /api/upload` route using multer + R2 SDK that accepts multipart form file, uploads to Cloudflare R2, returns URL. Protect with `identifier` + role middleware. Alternatively, handle uploads directly from the client to R2 via presigned URLs.

---

## 2. Frontend Pages — Replace Server Action Imports with fetch()

### 2.1 Helper Utility (Optional but Recommended)
Create `lib/api.ts` with a base fetch wrapper that:
- Uses `process.env.NEXT_PUBLIC_API_URL` as base
- Handles JSON parsing, error handling
- Optionally reads auth cookie/header for protected routes

### 2.2 admin-create-delete/page.tsx
**Replace**: `createAdminAction`, `deleteAdminAction`, `fetchAdminAction`
**With**:
- `fetch` GET → `NEXT_PUBLIC_API_URL/api/admin`
- `fetch` PUT → `NEXT_PUBLIC_API_URL/api/admin/update-role`
- `fetch` PUT → `NEXT_PUBLIC_API_URL/api/admin/demote`

### 2.3 categories/* pages (4 files)
| Page | Replaces | New fetch |
|---|---|---|
| `categories/page.tsx` | `fetchAllCategoryAction` | GET `/api/categories/all-categories` |
| `categories/add-new/page.tsx` | `createCategoryAction` | POST `/api/categories/create-category` |
| `categories/update/[categoryId]/page.tsx` | `fetchCategoryAction`, `updateCategoryAction` | GET `/api/categories/:id`, PUT `/api/categories/update-category/:id` |
| `categories/delete/[categoryId]/page.tsx` | `deleteCategoryAction` | DELETE `/api/categories/delete-category/:id` |

### 2.4 inventory/* pages (2 files)
| Page | Replaces | New fetch |
|---|---|---|
| `inventory/page.tsx` | `createInventoryAction`, `fetchAllInventoryAction`, `deleteInventoryAction`, `fetchAllCategoryAction`, `fetchSubcategoriesByCategoryAction` | POST `/api/inventory/create`, GET `/api/inventory`, DELETE `/api/inventory/delete/:id`, GET `/api/categories/all-categories`, GET `/api/subcategories/by-category/:categoryId` |
| `inventory/[id]/page.tsx` | `fetchInventoryById`, `updateInventoryAction`, `uploadInventoryImage`, `fetchAllCategoryAction`, `fetchSubcategoriesByCategoryAction` | GET `/api/inventory/:id`, PUT `/api/inventory/update/:id`, POST `/api/upload`, GET `/api/categories/all-categories`, GET `/api/subcategories/by-category/:categoryId` |

### 2.5 offers/* pages (4 files)
| Page | Replaces | New fetch |
|---|---|---|
| `offers/page.tsx` | `fetchAllOfferAction` | GET `/api/offers/all-offers` |
| `offers/add-new/page.tsx` | `createOfferAction`, `fetchAllCategoryAction`, `fetchSubcategoriesByCategoryAction` | POST `/api/offers/create-offer`, GET `/api/categories/all-categories`, GET `/api/subcategories/by-category/:categoryId` |
| `offers/update/[offerId]/page.tsx` | `fetchOfferAction`, `updateOfferAction`, `fetchAllCategoryAction`, `fetchAllSubcategoryAction`, `fetchAllInventoryAction` | GET `/api/offers/:id`, PUT `/api/offers/update-offer/:id`, GET `/api/categories/all-categories`, GET `/api/subcategories/all-subcategories`, GET `/api/inventory` |
| `offers/delete/[offerId]/page.tsx` | `deleteOfferAction` | DELETE `/api/offers/delete-offer/:id` |

### 2.6 subcategories/* pages (4 files)
| Page | Replaces | New fetch |
|---|---|---|
| `subcategories/page.tsx` | `fetchAllSubcategoryAction` | GET `/api/subcategories/all-subcategories` |
| `subcategories/add-new/page.tsx` | `createSubcategoryAction`, `fetchAllCategoryAction` | POST `/api/subcategories/create-subcategory`, GET `/api/categories/all-categories` |
| `subcategories/update/[subcategoryId]/page.tsx` | `fetchSubcategoryAction`, `updateSubcategoryAction`, `fetchAllCategoryAction` | GET `/api/subcategories/:id`, PUT `/api/subcategories/update-subcategory/:id`, GET `/api/categories/all-categories` |
| `subcategories/delete/[subcategoryId]/page.tsx` | `deleteSubcategoryAction` | DELETE `/api/subcategories/delete-subcategory/:id` |

### 2.7 superadmin-controls/page.tsx
**Replace**: `fetchDashboardStatsAction`
**With**: `fetch` GET → `NEXT_PUBLIC_API_URL/api/revenue`

### 2.8 moderator-controls/sales-ledger/page.tsx
**Replace**: `saleProductAction`, `fetchSalesByTransactionAction`
**With**:
- POST → `/api/sales/batch-checkout`
- GET → `/api/sales/transaction/:transactionId`

### 2.9 components/ProductSearchSidebar.tsx
**Replace**: `searchInventoryAction`
**With**: GET → `/api/inventory/search?q=query`

### 2.10 Image Upload Strategy
For pages that use `uploadInventoryImage` or `uploadToR2`:
- Option A: Create `POST /api/upload` on Express (multer + R2 SDK)
- Option B: Use R2 presigned URLs from a `GET /api/upload/presigned-url` endpoint, then upload directly from browser
- **Recommendation**: Option A is simpler and keeps auth on the server

---

## 3. Cleanup

### 3.1 Remove Server Actions (After Migration Verified)
Once all pages are migrated and tested, delete:
- `actions/adminActions.js`
- `actions/categoryActions.js`
- `actions/inventoryActions.js`
- `actions/offerActions.js`
- `actions/salesActions.js`
- `actions/subcategoryActions.js`
- `actions/superadminAction.js`
- `actions/superadminActions.js` (empty)
- `actions/productsAction.js` (unused)
- `actions/trendingActions.js` (empty)

### 3.2 Verify No Lingering Imports
Run a search for `@/actions/` across the entire frontend to confirm zero remaining imports.

### 3.3 Remove Dead Dependencies (if applicable)
- `@/lib/mongodb` — if no longer imported by any frontend code, delete it
- `@/lib/checkAdmin`, `@/lib/checkModerator`, `@/lib/checksuperAdmin` — remove if only used by actions
- `@/model/*` — remove frontend Mongoose model aliases if they only served server actions

---

## 4. Edge Cases & Considerations

### 4.1 Auth/Session Handling
Server actions used `verifyAdmin()` / `verifyModerator()` / `verifySuperAdmin()` which read the session on the server. After conversion, protected API calls need the auth cookie/token sent with the fetch request. The Express server already uses `identifier` middleware that reads cookies — ensure the auth cookie is sent (NextAuth session token or Express JWT cookie).

### 4.2 FormData → JSON
Server actions receive `FormData` directly. Express API expects JSON body. All form submission pages need to convert `FormData` to JSON before sending, OR the Express routes need to accept multipart/form-data (multer).

### 4.3 File Uploads
Pages that upload images currently pass File objects through server actions. Need to either:
- Use the new `/api/upload` endpoint and send FormData
- Handle upload separately from the data mutation (upload first, get URL, then send URL in JSON body)

### 4.4 Product Actions (productsAction.js)
This file is **not imported by any page**. It may be dead code or intended for future use. Can be safely removed without migration.

### 4.5 Empty Actions
`trendingActions.js` and `superadminActions.js` are empty files. Can be deleted immediately.

---

## 5. Execution Order

1. **Express server changes first**: Create admin router, enhance sales controller (batch checkout + transaction query), add inventory search route, create upload route
2. **Verify Express routes work** with curl/Postman
3. **Migrate frontend pages** one domain at a time, starting with simplest (categories)
4. **Test each page** after migration
5. **Clean up** unused actions, libs, and model aliases
