# Taste (Continuously Learned by [CommandCode][cmd])

[cmd]: https://commandcode.ai/

# routing
- Use product name/slug instead of _id for product detail URLs (e.g., /products/product-name, not /products/67a123...). Confidence: 0.75
- Avoid redundant path segments in Express routes (e.g., prefer /:slug directly over /slug/:slug). Confidence: 0.70

# architecture
- This is a full-stack project — use Express server controllers/routers in /server/ for data APIs (including auth like /api/auth/clear-cookie, /api/auth/sync-cookie), not Next.js App Router API routes. Confidence: 0.80

# components
- Use dedicated React components for invoice/PDF generation instead of inline functions. Confidence: 0.65
- Prefer PDF download over HTML download for document outputs (e.g., invoices). Confidence: 0.65

# react
- Never call URL.createObjectURL() during render — move blob URL creation into useEffect with proper cleanup to avoid cascading re-renders that reset uncontrolled form inputs. Confidence: 0.70

# model
- Don't add model fields the user didn't explicitly request — only add fields that are part of the user's stated requirements. Confidence: 0.80

# validation
- When validating Mongoose subdocument arrays with Joi, strip `_id` fields before validation or use `.unknown(true)` — Mongoose auto-adds `_id` to subdocuments, and Joi rejects unknown keys by default. Confidence: 0.70

# javascript
- Server-side code in /server/ is plain JavaScript (.js) — do not use TypeScript type annotations (e.g., `: any`, `: number`) in .js files as they cause SyntaxError crashes. Confidence: 0.82

# workflow
- Before implementing a feature, create a task.md file at project root outlining the plan, then analyze it to confirm the approach before writing code. Confidence: 0.65
- After task.md analysis, create a separate plan.md with the detailed implementation plan (specific file changes, routes, API endpoints, execution order) derived from the task breakdown. Confidence: 0.70
