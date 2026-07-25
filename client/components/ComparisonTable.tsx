'use client';

import Link from 'next/link';
import Image from 'next/image';
import type { BaseVariant } from '@/lib/comparison';

interface ComparisonTableProps {
  items: BaseVariant[];
}

function availabilityBadge(inStock: boolean) {
  if (inStock) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <span className="w-2 h-2 rounded-full bg-success inline-block" /> In Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-error">
      <span className="w-2 h-2 rounded-full bg-error inline-block" /> Out of Stock
    </span>
  );
}

export default function ComparisonTable({ items }: ComparisonTableProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-20 text-base-content/60">
        <p className="text-lg">No products selected for comparison.</p>
      </div>
    );
  }

  // Union of all spec-defining keys across compared products.
  const specKeys = Array.from(
    new Set(items.flatMap((it) => Object.keys(it.specDefiningValues)))
  );

  // Product-level specifications (like "Main Camera", "Battery", etc.)
  const productSpecKeys = Array.from(
    new Set(
      items.flatMap((it) => (it.specifications || []).map((s) => s.key))
    )
  );

  const rowHasDiff = (key: string) =>
    new Set(items.map((it) => it.specDefiningValues[key] ?? '—')).size > 1;

  const itemKey = (it: BaseVariant) => it.representativeVariantId || it.productId || Math.random().toString(36).slice(2);

  return (
    <div className="overflow-x-auto rounded-xl border border-base-content/10 bg-base-100">
      <table className="w-full">
        <thead>
          <tr className="bg-base-200/50">
            <th className="text-left text-xs font-semibold uppercase tracking-wider text-base-content/60 px-4 py-3 w-44 align-bottom">
              Product
            </th>
            {items.map((it) => (
              <th key={itemKey(it)} className="text-center px-4 py-4 align-top">
                <Link
                  href={it.productSlug ? `/products/${it.productSlug}` : '#'}
                  className="block hover:text-primary transition-colors"
                >
                  <div className="relative w-24 h-24 mx-auto mb-2 rounded-lg overflow-hidden bg-base-200">
                    {it.productImage ? (
                      <Image
                        src={it.productImage}
                        alt={it.productName}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-base-content/40 text-xs">
                        N/A
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-semibold leading-tight line-clamp-2">{it.productName}</p>
                  {it.representativeVariantName && (
                    <p className="text-xs text-base-content/60 mt-0.5">{it.representativeVariantName}</p>
                  )}
                </Link>
                <div className="mt-2">{availabilityBadge(it.inStock)}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {/* Price row — always pinned first */}
          <tr className="border-t border-base-content/10">
            <td className="px-4 py-3 text-sm font-semibold text-base-content/80">Price</td>
            {items.map((it) => (
              <td key={`price-${itemKey(it)}`} className="px-4 py-3 text-center">
                {it.inStock ? (
                  <div className="flex items-center justify-center gap-2">
                    {it.salePrice ? (
                      <>
                        <span className="text-base font-bold text-success">
                          ${it.salePrice.toFixed(2)}
                        </span>
                        <span className="text-xs text-base-content/40 line-through">
                          ${it.basePrice.toFixed(2)}
                        </span>
                      </>
                    ) : (
                      <span className="text-base font-bold">${it.basePrice.toFixed(2)}</span>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-base-content/40 line-through">
                    ${it.basePrice.toFixed(2)}
                  </span>
                )}
              </td>
            ))}
          </tr>

          {/* Product-level specifications (e.g. Main Camera, Battery, etc.) */}
          {productSpecKeys.length > 0 && (
            <>
              <tr className="border-t-2 border-base-content/10 bg-base-200/30">
                <td colSpan={items.length + 1} className="px-4 py-2 text-xs font-semibold text-base-content/60 uppercase tracking-wider">
                  Specifications
                </td>
              </tr>
              {productSpecKeys.map((key) => {
                const values = items.map((it) =>
                  (it.specifications || []).find((s) => s.key === key)?.value || '—'
                );
                const hasDiff = new Set(values).size > 1;
                return (
                  <tr key={`spec-${key}`} className="border-t border-base-content/10">
                    <td
                      className={`px-4 py-3 text-sm font-semibold text-base-content/80 ${
                        hasDiff ? 'border-l-4 border-warning bg-warning/5' : ''
                      }`}
                    >
                      <span className="capitalize">{key}</span>
                      {hasDiff && (
                        <span className="badge badge-warning badge-xs ml-2 align-middle">diff</span>
                      )}
                    </td>
                    {items.map((it) => (
                      <td
                        key={`spec-${key}-${itemKey(it)}`}
                        className={`px-4 py-3 text-center text-sm ${
                          hasDiff ? 'border-l-4 border-warning bg-warning/5' : ''
                        }`}
                      >
                        {values[items.indexOf(it)]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </>
          )}

          {/* Variant-level spec-defining attributes (storage, etc.) */}
          {specKeys.length > 0 && (
            <>
              <tr className="border-t-2 border-base-content/10 bg-base-200/30">
                <td colSpan={items.length + 1} className="px-4 py-2 text-xs font-semibold text-base-content/60 uppercase tracking-wider">
                  Variant Details
                </td>
              </tr>
              {specKeys.map((key) => {
                const hasDiff = rowHasDiff(key);
                return (
                  <tr key={key} className="border-t border-base-content/10">
                    <td
                      className={`px-4 py-3 text-sm font-semibold text-base-content/80 ${
                        hasDiff ? 'border-l-4 border-warning bg-warning/5' : ''
                      }`}
                    >
                      <span className="capitalize">{key}</span>
                      {hasDiff && (
                        <span className="badge badge-warning badge-xs ml-2 align-middle">diff</span>
                      )}
                    </td>
                    {items.map((it) => (
                      <td
                        key={`${key}-${itemKey(it)}`}
                        className={`px-4 py-3 text-center text-sm ${
                          hasDiff ? 'border-l-4 border-warning bg-warning/5' : ''
                        }`}
                      >
                        {it.specDefiningValues[key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </>
          )}

          {/* Cosmetic variants summary */}
          {items.some((it) => Object.keys(it.cosmeticValues).length > 0) && (
            <tr className="border-t border-base-content/10 bg-base-200/30">
              <td className="px-4 py-2 text-xs italic text-base-content/60">Available variants</td>
              {items.map((it) => {
                const cosmeticCount = Object.keys(it.cosmeticValues).length;
                return (
                  <td key={`cosmetic-${itemKey(it)}`} className="px-4 py-2 text-center text-xs text-base-content/60">
                    {cosmeticCount > 0
                      ? `${it.totalQuantity} in stock across ${cosmeticCount} cosmetic option${
                          cosmeticCount === 1 ? '' : 's'
                        }`
                      : '—'}
                  </td>
                );
              })}
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
