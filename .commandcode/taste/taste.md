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

