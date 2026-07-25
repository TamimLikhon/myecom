// COSMETIC_DIMENSIONS: variant attributes that do NOT affect core specs.
// Verified against inventoryModel.js — variants store attributes as { key, value }
// pairs. Region (JP vs USA) and Color are cosmetic: same hardware, different SKU.
// Storage/Size/RAM etc. change the actual product capability and are spec-defining.
// Update if the inventory schema changes to introduce new dimension types.
const COSMETIC_DIMENSIONS: readonly string[] = ['region', 'color'] as const;

export interface RawAttribute {
  key: string;
  value: string;
}

export interface RawVariant {
  _id?: string;
  name?: string;
  price: number;
  salePrice?: number | null;
  quantity: number;
  imageUrl?: string[] | string;
  attributes?: RawAttribute[];
}

export interface ProductParentLite {
  _id: string;
  name: string;
  slug?: string;
  imageUrl?: string;
  description?: string;
  basePrice?: number;
  salePrice?: number;
  quantity?: number;
  category?: { _id?: string; name?: string };
  specifications?: { key: string; value: string }[];
}

export interface BaseVariant {
  productId: string;
  productName: string;
  productSlug?: string;
  productImage: string;
  basePrice: number;
  salePrice?: number;
  inStock: boolean;
  totalQuantity: number;
  cosmeticValues: Record<string, string>;
  specDefiningValues: Record<string, string>;
  representativeVariantId?: string;
  representativeVariantName?: string;
  specifications?: { key: string; value: string }[];
}

function attrsToRecord(attrs: RawAttribute[] | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const a of attrs || []) {
    if (a.key) out[a.key.toLowerCase()] = a.value;
  }
  return out;
}

function firstImage(images: string[] | string | undefined, fallback?: string): string {
  if (Array.isArray(images)) return images[0] || fallback || '';
  if (typeof images === 'string' && images) return images;
  return fallback || '';
}

function buildSpecKey(attrs: Record<string, string>, cosmetic: readonly string[]): string {
  const parts: string[] = [];
  for (const k of Object.keys(attrs).sort()) {
    if (cosmetic.includes(k.toLowerCase())) continue;
    parts.push(`${k}=${attrs[k]}`);
  }
  return parts.join('|');
}

/**
 * Collapses a flat variant list into base variants by stripping cosmetic dimensions.
 *
 * @example
 * // iPhone 17 Pro Max variants: [JP-256GB, USA-256GB, JP-512GB, USA-512GB]
 * // cosmeticDimensions: ['region', 'color']
 * // Result: [BaseVariant(256GB), BaseVariant(512GB)]
 *
 * @example
 * // Non-variant product with no variants → returns [BaseVariant(product itself)]
 */
export function resolveBaseVariants(
  variants: RawVariant[],
  cosmeticDimensions: readonly string[] | string[] = COSMETIC_DIMENSIONS,
  product?: ProductParentLite
): BaseVariant[] {
  const cosmeticArr = cosmeticDimensions.map((d) => d.toLowerCase());
  const cosmetic = new Set(cosmeticArr);

  // Group variants by their spec-defining key (stripping cosmetic dims).
  const groups = new Map<string, RawVariant[]>();
  for (const v of variants) {
    const attrs = attrsToRecord(v.attributes);
    const key = buildSpecKey(attrs, cosmeticArr);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(v);
  }

  // Fall back to a synthetic single-variant if the product has no variants
  // but carries top-level price/stock. This keeps non-variant products comparable.
  if (groups.size === 0 && product) {
    return [
      {
        productId: product._id,
        productName: product.name,
        productSlug: product.slug,
        productImage: firstImage(undefined, product.imageUrl),
        basePrice: product.basePrice ?? product.salePrice ?? 0,
        salePrice: product.salePrice,
        inStock: (product.quantity ?? 0) > 0,
        totalQuantity: product.quantity ?? 0,
        cosmeticValues: {},
        specDefiningValues: {},
        specifications: product.specifications,
      },
    ];
  }

  const result: BaseVariant[] = [];
  for (const [, group] of groups) {
    // Pick representative: prefer in-stock, then lowest price, then first.
    const sorted = [...group].sort((a, b) => {
      const aIn = a.quantity > 0 ? 0 : 1;
      const bIn = b.quantity > 0 ? 0 : 1;
      if (aIn !== bIn) return aIn - bIn;
      return (a.salePrice ?? a.price) - (b.salePrice ?? b.price);
    });
    const rep = sorted[0];

    const allAttrs = group.map((v) => attrsToRecord(v.attributes));
    const cosmeticValues: Record<string, string> = {};
    const specDefiningValues: Record<string, string> = {};
    for (const attrs of allAttrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (cosmetic.has(k)) {
          if (!(k in cosmeticValues)) cosmeticValues[k] = v;
        } else {
          specDefiningValues[k] = v;
        }
      }
    }

    const totalQuantity = group.reduce((sum, v) => sum + (v.quantity || 0), 0);
    const inStock = totalQuantity > 0;

    result.push({
      productId: product?._id || rep._id || '',
      productName: product?.name || rep.name || '',
      productSlug: product?.slug,
      productImage: firstImage(rep.imageUrl, product?.imageUrl),
      basePrice: rep.salePrice ?? rep.price,
      salePrice: rep.salePrice ?? undefined,
      inStock,
      totalQuantity,
      cosmeticValues,
      specDefiningValues,
      representativeVariantId: rep._id,
      representativeVariantName: rep.name,
      specifications: product?.specifications,
    });
  }

  // Stable ordering: by representative base price ascending
  result.sort((a, b) => (a.salePrice ?? a.basePrice) - (b.salePrice ?? b.basePrice));
  return result;
}

export { COSMETIC_DIMENSIONS };
