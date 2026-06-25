# Server Architecture & Code Format

## Project Structure

```
server/
├── index.js              # Entry point — Express app, middleware, DB connection, route mounting
├── controllers/          # Business logic handlers (13 files)
├── routers/              # Route definitions (13 files, 1:1 with controllers)
├── models/               # Mongoose schemas (9 files)
├── middlewares/          # Auth & role-based guards (5 files)
└── utils/                # Utility helpers (1 file)
```

## Tech Stack
- **Runtime**: Node.js with ES Modules (`"type": "module"`)
- **Framework**: Express 5
- **Database**: MongoDB via Mongoose 9
- **Validation**: Joi
- **Auth**: JWT (jsonwebtoken)
- **File Upload**: multer + AWS SDK (Cloudflare R2)

---

## Controllers (`/controllers/`)

### Naming Convention
`{feature}Controller.js` — e.g., `authController.js`, `inventoryController.js`

### Export Style
**Named exports only** — no default exports for controller logic.

```javascript
export async function handlerName(req, res) { ... }
```

### Handler Pattern
Every handler wraps logic in try/catch with consistent error response:

```javascript
export async function getAllItems(req, res) {
  try {
    const items = await Model.find({});
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
```

### Response Format
Always returns `{ success: boolean, data?: any, message?: string }`:
- Success with data: `{ success: true, data: result }`
- Success with message: `{ success: true, message: 'Item created' }`
- Error: `{ success: false, message: 'Error description' }`

### Status Codes
- `200` — Success
- `201` — Created
- `400` — Validation error / bad request
- `404` — Not found
- `500` — Server error

### Joi Validation
Schemas defined at top of file, validated in handler:

```javascript
import Joi from 'joi';

const createSchema = Joi.object({
  name: Joi.string().required(),
  price: Joi.number().required(),
});

export async function createItem(req, res) {
  try {
    const { error } = createSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, message: error.details[0].message });
    }

    const item = await Model.create(req.body);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
}
```

### Auth Access
Handlers access the authenticated user via `req.user` (set by `identifier` middleware):
```javascript
const { userId, email, role } = req.user;
```

---

## Models (`/models/`)

### Naming Convention
`{feature}Model.js` — e.g., `usersModel.js`, `inventoryModel.js`

### Export Style
**Default export** of compiled Mongoose model.

### Schema Pattern
```javascript
import { Schema, model } from 'mongoose';

const itemSchema = Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    price: { type: Number, required: true },
    imageUrl: { type: [String] },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

export default model('Item', itemSchema);
```

### Key Patterns
- **Schema syntax**: `Schema({...})` — no `new` keyword
- **Timestamps**: Always `{ timestamps: true }`
- **Refs**: `{ type: Schema.Types.ObjectId, ref: 'ModelName' }`
- **Enums**: `{ type: String, enum: ['value1', 'value2'], default: 'value1' }`
- **Arrays**: `{ type: [String] }` or `{ type: [{ field: String }] }`

### Pre-save Hooks (Optional)
Used for slug generation:
```javascript
itemSchema.pre('save', async function () {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
});
```

---

## Routers (`/routers/`)

### Naming Convention
`{feature}Router.js` — 1:1 mapping with controllers.

### Export Style
**Default export** of Express Router instance.

### Router Pattern
```javascript
import { Router } from 'express';
import { getAll, getById, create, update, remove } from '../controllers/featureController.js';
import { identifier } from '../middlewares/identification.js';
import { requireAdmin } from '../middlewares/checkadmin.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/create', identifier, requireAdmin, create);
router.put('/update/:id', identifier, requireAdmin, update);
router.delete('/delete/:id', identifier, requireAdmin, remove);

export default router;
```

### Access Levels

| Level | Middleware Chain | Example |
|---|---|---|
| Public | None | `GET /all`, `GET /:id` |
| Authenticated | `identifier` | `POST /cart/add` |
| Moderator | `identifier` + `requireModerator` | `POST /sales/create` |
| Admin | `identifier` + `requireAdmin` | `POST /categories/create` |
| SuperAdmin | `identifier` + `requireSuperAdmin` | `GET /admin/` |
| Multi-role | `identifier` + `requireRole` | `POST /inventory/create` |

### Route Mounting (in `index.js`)
```javascript
app.use('/api/{feature}', featureRouter);
```

---

## Middlewares (`/middlewares/`)

### Naming Convention
- `identification.js` — JWT auth extraction & verification
- `check{role}.js` — Role-specific guards (e.g., `checkadmin.js`, `checksuperAdmin.js`)

### Export Style
**Named exports** — `export function middlewareName(req, res, next)`

### Auth Middleware (`identification.js`)
Extracts JWT from multiple sources:
1. `req.cookies['Authorization']` — browser cookie
2. `req.headers.authorization` — API client header
3. `req.headers['x-user-id']` — NextAuth fallback

```javascript
export function identifier(req, res, next) {
  const token = /* extract from cookie or header */;
  if (!token) return res.status(401).json({ success: false, message: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.TOKEN_SECRET);
    req.user = decoded; // { userId, email, role }
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
}
```

### Role Guards
```javascript
export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  next();
}
```

Available guards: `requireAdmin`, `requireSuperAdmin`, `requireModerator`, `requireRole` (admin/moderator/superadmin)

---

## Entry Point (`index.js`)

### Structure
```javascript
import 'dotenv/config';
import express, { json, urlencoded } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connect } from 'mongoose';

// Register all models (imports trigger Mongoose schema registration)
import './models/usersModel.js';
import './models/productsModel.js';
// ... etc

// Import all routers
import authRouter from './routers/authRouter.js';
import productsRouter from './routers/productsRouter.js';
// ... etc

const app = express();
app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.use(json());
app.use(urlencoded({ extended: true }));

connect(process.env.MONGODB_URI)
  .then(() => console.log('Database connected'))
  .catch((err) => console.log(err));

// Mount routers
app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
// ... etc

app.listen(process.env.PORT, () => console.log('listening...'));
```

---

## Data Flow

```
Client Request
  ↓
index.js (middleware chain: cors → helmet → cookieParser → json → urlencoded)
  ↓
Router (matches route, applies middleware chain)
  ↓
Middleware 1: identifier (verify JWT, set req.user)
  ↓
Middleware 2: requireAdmin/requireModerator/requireRole (check role)
  ↓
Controller handler (business logic, Joi validation, DB operations)
  ↓
Response: { success: boolean, data?: any, message?: string }
```

---

## Summary Checklist

| Layer | Export | Naming | Key Pattern |
|---|---|---|---|
| Controller | Named `export async function` | `{feature}Controller.js` | try/catch + `console.log(error)` + `{ success, data/message }` |
| Model | `export default model()` | `{feature}Model.js` | `Schema({...}, { timestamps: true })` |
| Router | `export default router` | `{feature}Router.js` | `Router()` + middleware chain + handler |
| Middleware | Named `export function` | `check{role}.js` | `req.user` from JWT + `next()` or `403` |
