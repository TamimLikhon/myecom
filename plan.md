# Implementation Plan: Convert Server Actions to Express API Fetching

## Phase 1: Express Server — New Routes & Enhancements

### 1.1 Create Admin Router & Controller
**Files to create/modify:**
- `server/middlewares/checksuperAdmin.js` — verify if exists, create if missing (checks `req.user.role === 'superAdmin'`)
- `server/controllers/adminController.js` — new controller
- `server/routers/adminRouter.js` — new router
- `server/index.js` — mount the router

**`server/controllers/adminController.js`**:
```
- getAdmins: GET → User.find({ role: 'admin' }).select('name email role')
- upsertAdminRole: PUT → User.findOne({ email }), if not found 404, else set role, save
- demoteAdmin: PUT → User.findOne({ email }), if not found 404, else set role='user', save
```

**`server/routers/adminRouter.js`**:
```
GET    /                     → getAdmins           (identifier + requireSuperAdmin)
PUT    /update-role          → upsertAdminRole     (identifier + requireSuperAdmin)
PUT    /demote               → demoteAdmin         (identifier + requireSuperAdmin)
```

**`server/index.js`**:
```
import adminRouter from './routers/adminRouter.js';
app.use('/api/admin', adminRouter);
```

### 1.2 Enhance Sales Controller — Batch Checkout
**Files to modify:**
- `server/controllers/salesController.js`
- `server/routers/salesRouter.js`

**New function in `salesController.js` — `batchCheckout`**:
- Validate body: `{ buyerName, buyernumber, buyerAddress?, items: [{ productId, quantity, price }] }` using Joi
- Generate `transactionId` = `Date.now().toString(36) + Math.random().toString(36).substring(2,8)`
- Loop through items:
  - Find Inventory by `productId`, 404 if missing
  - Check `product.quantity >= item.quantity`, 400 if insufficient
  - `Inventory.findByIdAndUpdate(productId, { $inc: { quantity: -item.quantity } })`
  - `Sales.create({ buyerName, buyernumber, buyerAddress, productId, quantity, price, checkoutby: req.user.userId, transactionId })`
- Return `{ success: true, transactionId }`

**Add route**:
```
POST /batch-checkout → batchCheckout (identifier + requireModerator)
```

### 1.3 Sales by Transaction Query
**Add to `salesController.js`**:
```
getSalesByTransaction: GET → Sales.find({ transactionId })
  .populate('productId', 'productName imageUrl price')
  .populate('checkoutby', 'name email')
```

**Add route**:
```
GET /transaction/:transactionId → getSalesByTransaction (identifier)
```

### 1.4 Inventory Search
**Modify `server/controllers/inventoryController.js`**:
```
searchInventory: GET → req.query.q
  → Inventory.find({ productName: { $regex: q, $options: 'i' } })
    .select('productName imageUrl price quantity').limit(10)
```

**Modify `server/routers/inventoryRouter.js`**:
```
router.get('/search', searchInventory);
```
Note: Place BEFORE `router.get('/:slug', ...)` to avoid "search" being treated as a slug.

### 1.5 Dashboard Stats (Revenue) — Verify
Route already exists: `GET /api/revenue` → `revenueController.getAllStats`.
- Protected by `identifier + requireSuperAdmin`
- Returns `{ sales24h, sales7d, sales30d, totalInventory, revenue24h, revenue7d, revenue30d }`
- Matches `superadminAction.fetchDashboardStatsAction` exactly
- **No changes needed**

### 1.6 Image Upload Endpoint
**Files to create/modify:**
- Install `multer` in `/server`: `npm install multer @aws-sdk/client-s3 @aws-sdk/lib-storage`
- `server/controllers/uploadController.js` — new controller
- `server/routers/uploadRouter.js` — new router
- `server/index.js` — mount router

**`server/controllers/uploadController.js`**:
```
uploadFile:
- Use multer memory storage (single file)
- Upload buffer to R2 using @aws-sdk/client-s3 PutObjectCommand
- Generate key: `${folder}/${Date.now()}-${slugify(originalname)}`
- Return `{ success: true, url: publicUrl }`
- Protect with identifier + requireAdmin
```

**`server/routers/uploadRouter.js`**:
```
POST / → multer.single('file'), uploadFile (identifier + requireAdmin)
```

**`server/index.js`**:
```
import uploadRouter from './routers/uploadRouter.js';
app.use('/api/upload', uploadRouter);
```

---

## Phase 2: Frontend — API Fetch Utility

### 2.1 Create `lib/api.ts`
**File to create:** `lib/api.ts`

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL;

interface FetchOptions extends RequestInit {
  params?: Record<string, string>;
}

export async function apiFetch<T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<{ success: boolean; data?: T; message?: string; error?: string }> {
  const { params, ...init } = options;
  
  let url = `${API_BASE}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams}`;
  }

  const res = await fetch(url, {
    ...init,
    credentials: 'include', // Send cookies for Express JWT auth
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });

  const json = await res.json();
  return json;
}
```

---

## Phase 3: Frontend Page Migrations (in order)

### 3.1 Categories (Simplest — 4 pages)

**`app/admin-controls/categories/page.tsx`**:
- Remove: `import { fetchAllCategoryAction } from '@/actions/categoryActions'`
- Add: `import { apiFetch } from '@/lib/api'`
- Replace: `fetchAllCategoryAction()` → `apiFetch('/api/categories/all-categories')` then extract `.data`

**`app/admin-controls/categories/add-new/page.tsx`**:
- Remove: `import { createCategoryAction } from '@/actions/categoryActions'`
- Current flow: sends FormData (image file + text fields) through server action
- New flow: 
  1. Upload image via `POST /api/upload` (FormData), get back URL
  2. Send `POST /api/categories/create-category` with JSON `{ name, description, imageUrl }`

**`app/admin-controls/categories/update/[categoryId]/page.tsx`**:
- Replace: `fetchCategoryAction(id)` → `apiFetch('/api/categories/${id}')`
- Replace: `updateCategoryAction(formData)` → upload image first (if new), then `apiFetch('/api/categories/update-category/${id}', { method: 'PUT', body: JSON.stringify(data) })`

**`app/admin-controls/categories/delete/[categoryId]/page.tsx`**:
- Replace: `deleteCategoryAction(id)` → `apiFetch('/api/categories/delete-category/${id}', { method: 'DELETE' })`

### 3.2 Subcategories (4 pages)

**`app/admin-controls/subcategories/page.tsx`**:
- Replace: `fetchAllSubcategoryAction()` → `apiFetch('/api/subcategories/all-subcategories')`

**`app/admin-controls/subcategories/add-new/page.tsx`**:
- Replace: `createSubcategoryAction(formData)` → upload image → `apiFetch('/api/subcategories/create-subcategory', { method: 'POST', body: JSON... })`
- Replace: `fetchAllCategoryAction()` → `apiFetch('/api/categories/all-categories')`

**`app/admin-controls/subcategories/update/[subcategoryId]/page.tsx`**:
- Replace: `fetchSubcategoryAction(id)` → `apiFetch('/api/subcategories/${id}')`
- Replace: `updateSubcategoryAction(formData)` → upload if new image → `apiFetch('/api/subcategories/update-subcategory/${id}', { method: 'PUT', ... })`

**`app/admin-controls/subcategories/delete/[subcategoryId]/page.tsx`**:
- Replace: `deleteSubcategoryAction(id)` → `apiFetch('/api/subcategories/delete-subcategory/${id}', { method: 'DELETE' })`

### 3.3 Offers (4 pages)

**`app/admin-controls/offers/page.tsx`**:
- Replace: `fetchAllOfferAction()` → `apiFetch('/api/offers/all-offers')`

**`app/admin-controls/offers/add-new/page.tsx`**:
- Replace: `createOfferAction(formData)` → `apiFetch('/api/offers/create-offer', { method: 'POST', ... })`
- Replace: `fetchAllCategoryAction()` → `apiFetch('/api/categories/all-categories')`
- Replace: `fetchSubcategoriesByCategoryAction(catId)` → `apiFetch('/api/subcategories/by-category/${catId}')`

**`app/admin-controls/offers/update/[offerId]/page.tsx`**:
- Replace: `fetchOfferAction(id)` → `apiFetch('/api/offers/${id}')`
- Replace: `updateOfferAction(formData)` → `apiFetch('/api/offers/update-offer/${id}', { method: 'PUT', ... })`
- Replace: `fetchAllCategoryAction` / `fetchAllSubcategoryAction` / `fetchAllInventoryAction` → corresponding API calls

**`app/admin-controls/offers/delete/[offerId]/page.tsx`**:
- Replace: `deleteOfferAction(id)` → `apiFetch('/api/offers/delete-offer/${id}', { method: 'DELETE' })`

### 3.4 Inventory (2 pages — most complex, uses file uploads)

**`app/admin-controls/inventory/page.tsx`**:
- Replace: `fetchAllInventoryAction()` → `apiFetch('/api/inventory')`
- Replace: `fetchAllCategoryAction()` → `apiFetch('/api/categories/all-categories')`
- Replace: `fetchSubcategoriesByCategoryAction(catId)` → `apiFetch('/api/subcategories/by-category/${catId}')`
- Replace: `createInventoryAction(formData)` → split into upload step + JSON submit step
- Replace: `deleteInventoryAction(id)` → `apiFetch('/api/inventory/delete/${id}', { method: 'DELETE' })`

**`app/admin-controls/inventory/[id]/page.tsx`**:
- Replace: `fetchInventoryById(id)` → `apiFetch('/api/inventory/${id}')`
- Replace: `updateInventoryAction(id, data)` → `apiFetch('/api/inventory/update/${id}', { method: 'PUT', body: JSON... })`
- Replace: `uploadInventoryImage(file)` → `POST /api/upload` as FormData
- Replace: dropdown data fetchers → `apiFetch` calls

### 3.5 Admin User Management

**`app/admin-controls/admin-create-delete/page.tsx`**:
- Replace: `fetchAdminAction()` → `apiFetch('/api/admin')`
- Replace: `createAdminAction(formData)` → `apiFetch('/api/admin/update-role', { method: 'PUT', body: JSON... })`
- Replace: `deleteAdminAction(email)` → `apiFetch('/api/admin/demote', { method: 'PUT', body: JSON.stringify({ email }) })`

### 3.6 Super Admin Dashboard

**`app/superadmin-controls/page.tsx`**:
- Replace: `fetchDashboardStatsAction()` → `apiFetch('/api/revenue')`

### 3.7 Moderator Sales Ledger

**`app/moderator-controls/sales-ledger/page.tsx`**:
- Replace: `saleProductAction(data)` → `apiFetch('/api/sales/batch-checkout', { method: 'POST', body: JSON... })`
- Replace: `fetchSalesByTransactionAction(txId)` → `apiFetch('/api/sales/transaction/${txId}')`

### 3.8 Product Search Sidebar

**`components/ProductSearchSidebar.tsx`**:
- Replace: `searchInventoryAction(query)` → `apiFetch('/api/inventory/search', { params: { q: query } })`

---

## Phase 4: Cleanup

### 4.1 Delete Server Action Files
```
actions/adminActions.js
actions/categoryActions.js
actions/inventoryActions.js
actions/offerActions.js
actions/salesActions.js
actions/subcategoryActions.js
actions/superadminAction.js
actions/superadminActions.js
actions/productsAction.js
actions/trendingActions.js
```

### 4.2 Delete Dead Lib Files
Check if still imported elsewhere, then remove:
```
lib/mongodb.ts — if only used by actions
lib/checkAdmin.ts — if only used by actions
lib/checkModerator.ts — if only used by actions
lib/checksuperAdmin.ts — if only used by actions
lib/cloudflareUploader.ts — if only used by actions (upload now handled server-side)
```

### 4.3 Verify Clean Import Graph
Search `@/actions/` across entire project — expect zero results.

---

## Phase 5: Testing Checklist

- [ ] Categories: List → Add → Edit → Delete
- [ ] Subcategories: List → Add → Edit → Delete
- [ ] Offers: List → Add → Edit → Delete
- [ ] Inventory: List → Add (with variants) → Edit → Delete
- [ ] Admin Users: List → Promote → Demote
- [ ] Super Admin Dashboard: Stats load correctly
- [ ] Sales Ledger: Search product → Checkout → View transaction
- [ ] Product Search Sidebar: Autocomplete works
- [ ] Image uploads work for all forms
- [ ] Auth cookies sent with all protected API calls
- [ ] Error states display correctly (network errors, validation errors)
