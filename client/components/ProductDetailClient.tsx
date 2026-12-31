'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ImageGallery from '@/components/ImageGallery';
import QuantityStepper from '@/components/QuantityStepper';
import VariantPill from '@/components/VariantPill';
import CartComponent from '@/components/CartComponent';
import CompareComponent from '@/components/CompareComponent';
import SpecificationsTable from '@/components/SpecificationsTable';
import { useSession } from 'next-auth/react';

interface Attribute {
  key: string;
  value: string;
}

interface Variant {
  _id: string;
  name?: string;
  price: number;
  salePrice?: number;
  quantity: number;
  imageUrl: string;
  attributes?: Attribute[];
}

interface Specification {
  key: string;
  value: string;
}

export interface ProductParent {
  _id: string;
  name: string;
  description: string;
  brand?: string;
  price?: number;
  basePrice?: number;
  salePrice?: number;
  quantity?: number;
  category: { name: string };
  subcategory?: { name: string };
  imageUrl: string;
  hasVariants: boolean;
  specifications: Specification[];
  activeOffer?: { discountPercentage: number };
}

interface Props {
  parent: ProductParent;
  variants: Variant[];
}

type Tab = 'specification' | 'description' | 'warranty';
type StockState = 'in-stock' | 'out-of-stock' | 'preorder' | 'unknown';

const STOCK_THRESHOLD_LOW = 5;

function effectivePrice(base: number, offerPct?: number): string {
  if (!offerPct) return base.toFixed(2);
  return (base * (1 - offerPct / 100)).toFixed(2);
}

function stockStateFor(quantity: number, hasOffer?: boolean): StockState {
  if (quantity > STOCK_THRESHOLD_LOW) return 'in-stock';
  if (quantity > 0) return 'preorder';
  if (hasOffer) return 'preorder';
  return 'out-of-stock';
}

function AvailabilityBadge({ state }: { state: StockState }) {
  const config: Record<StockState, { dot: string; text: string; label: string }> = {
    'in-stock': { dot: 'bg-success', text: 'text-success', label: 'In Stock' },
    'preorder': { dot: 'bg-warning', text: 'text-warning', label: 'Pre-order' },
    'out-of-stock': { dot: 'bg-error', text: 'text-error', label: 'Out of Stock' },
    unknown: { dot: 'bg-base-content/40', text: 'text-base-content/60', label: 'Check Availability' },
  };
  const c = config[state];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${c.text}`}>
      <span className={`w-2 h-2 rounded-full inline-block ${c.dot}`} />
      {c.label}
    </span>
  );
}

export default function ProductDetailClient({ parent, variants }: Props) {
  const router = useRouter();
  const { data: session } = useSession();
  const hasVariants = parent.hasVariants && variants.length > 0;

  const productCode = useMemo(() => {
    const id = parent._id?.slice(-6)?.toUpperCase() || '';
    return `EG-${id || parent.name?.slice(0, 4)?.toUpperCase() || '0000'}`;
  }, [parent._id, parent.name]);

  // --- Variant dimension discovery ---
  const dimensions = useMemo(() => {
    const map = new Map<string, Set<string>>();
    for (const v of variants) {
      for (const attr of v.attributes || []) {
        if (!attr.key) continue;
        if (!map.has(attr.key)) map.set(attr.key, new Set());
        map.get(attr.key)!.add(attr.value);
      }
    }
    const list: { key: string; values: string[] }[] = [];
    for (const [key, valueSet] of map) {
      list.push({ key, values: Array.from(valueSet) });
    }
    // Prefer canonical display order: Color, Region, Storage, then the rest alphabetically
    const order = ['color', 'region', 'storage', 'size', 'capacity'];
    list.sort((a, b) => {
      const ai = order.indexOf(a.key.toLowerCase());
      const bi = order.indexOf(b.key.toLowerCase());
      if (ai !== -1 && bi !== -1) return ai - bi;
      if (ai !== -1) return -1;
      if (bi !== -1) return 1;
      return a.key.localeCompare(b.key);
    });
    return list;
  }, [variants]);

  // Default seed: pick first in-stock variant
  const seedVariant = useMemo(() => {
    if (!hasVariants) return null;
    return variants.find((v) => v.quantity > 0) || variants[0];
  }, [hasVariants, variants]);

  // selectedOptions: { color: 'Deep Blue', region: 'JP', storage: '256GB' }
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const seed: Record<string, string> = {};
    for (const attr of seedVariant?.attributes || []) {
      if (attr.key) seed[attr.key] = attr.value;
    }
    return seed;
  });

  // Active variant = best match for selectedOptions; falls back to seed
  const matchedVariant = useMemo(() => {
    if (!hasVariants) return null;
    const keys = Object.keys(selectedOptions);
    if (keys.length === 0) return seedVariant;

    const exact = variants.find((v) =>
      keys.every((k) => {
        const attr = (v.attributes || []).find((a) => a.key === k);
        return attr?.value === selectedOptions[k];
      })
    );
    if (exact) return exact;

    // Loose fallback: prefer a variant that matches the max number of selected options.
    let best: { v: Variant; score: number } | null = null;
    for (const v of variants) {
      let score = 0;
      for (const k of keys) {
        const attr = (v.attributes || []).find((a) => a.key === k);
        if (attr?.value === selectedOptions[k]) score++;
      }
      if (!best || score > best.score) best = { v, score };
    }
    return best?.v || seedVariant;
  }, [hasVariants, variants, selectedOptions, seedVariant]);

  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<Tab>('specification');

  // Sticky bottom CTA on mobile when on-page CTAs scroll out of view
  const ctaRef = useRef<HTMLDivElement>(null);
  const [stickyVisible, setStickyVisible] = useState(false);
  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setStickyVisible(!entry.isIntersecting),
      { threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // --- Price computation ---
  const activePrice = hasVariants
    ? matchedVariant
      ? (matchedVariant.salePrice ?? matchedVariant.price)
      : (parent.salePrice ?? parent.basePrice ?? parent.price ?? 0)
    : (parent.salePrice ?? parent.basePrice ?? parent.price ?? 0);

  const originalPrice = hasVariants
    ? matchedVariant?.salePrice
      ? matchedVariant.price
      : null
    : parent.salePrice
      ? (parent.basePrice ?? parent.price)
      : null;

  const offerPct = parent.activeOffer?.discountPercentage;
  const discounted = offerPct ? effectivePrice(activePrice, offerPct) : null;

  // --- Stock / availability ---
  const nonVariantStock = (parent as { quantity?: number }).quantity ?? 0;
  const stockQty = hasVariants ? (matchedVariant?.quantity ?? 0) : nonVariantStock;

  const stockState = stockStateFor(stockQty, !!offerPct);
  const maxQty = Math.min(stockQty > 0 ? stockQty : 1, 99);
  const isOutOfStock = hasVariants
    ? !matchedVariant || matchedVariant.quantity === 0
    : stockQty === 0;

  // --- Pill click handler ---
  const handlePillClick = useCallback((dim: string, value: string) => {
    setSelectedOptions((prev) => {
      const next = { ...prev, [dim]: value };
      // Clamp quantity if selected variant has lower stock than current qty
      return next;
    });
  }, []);

  // Auto-clamp quantity when stock decreases
  const clampedQuantity = Math.max(1, Math.min(quantity, maxQty));
  if (clampedQuantity !== quantity) {
    // Defer the state write so it doesn't run during render
    queueMicrotask(() => setQuantity(clampedQuantity));
  }

  // --- Images ---
  const images: string[] = useMemo(() => {
    const fromVariant = matchedVariant?.imageUrl;
    if (typeof fromVariant === 'string' && fromVariant) return [fromVariant];
    if (Array.isArray(fromVariant) && fromVariant.length > 0) return [fromVariant[0]];
    return parent.imageUrl ? [parent.imageUrl] : [];
  }, [matchedVariant, parent.imageUrl]);

  const handleBuyNow = async () => {
    if (isOutOfStock) return;
    const token = session?.user?.expressToken;
    if (!token) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/add`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        productId: parent._id,
        quantity,
        selectedvariant: matchedVariant?._id || parent._id,
      }),
    });
    router.push('/add-to-cart');
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'specification', label: 'Specification' },
    { key: 'description', label: 'Description' },
    { key: 'warranty', label: 'Warranty' },
  ];

  return (
    <main className='min-h-screen pb-32 lg:pb-12'>
      <div className='mx-auto max-w-6xl px-4 sm:px-6 py-8'>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12'>
          {/* Image Gallery */}
          <div>
            <ImageGallery images={images} alt={parent.name} />
          </div>

          {/* Info column */}
          <div className='flex flex-col gap-5'>
            {parent.brand && (
              <p className='text-xs font-bold uppercase tracking-[0.18em] text-primary'>
                {parent.brand}
              </p>
            )}
            <h1 className='text-3xl lg:text-4xl font-bold leading-tight'>{parent.name}</h1>

            {/* Price */}
            <div className='flex items-baseline gap-3 flex-wrap'>
              <span className='text-3xl font-bold'>
                ${discounted ?? activePrice.toFixed(2)}
              </span>
              {(originalPrice || (offerPct && discounted)) && (
                <span className='text-base text-base-content/40 line-through'>
                  ${activePrice.toFixed(2)}
                </span>
              )}
              {offerPct && discounted && (
                <span className='badge bg-success/15 text-success border-success/30 font-semibold'>
                  {offerPct}% OFF
                </span>
              )}
            </div>

            {/* Availability + product code */}
            <div className='flex items-center justify-between border-y border-base-content/10 py-3'>
              <AvailabilityBadge state={stockState} />
              <span className='text-xs text-base-content/50 font-mono'>
                Code: <span className='text-base-content/80'>{productCode}</span>
              </span>
            </div>

            {/* Variant pills */}
            {hasVariants && (
              <div className='space-y-5'>
                {dimensions.map((dim) => (
                  <div key={dim.key}>
                    <p className='text-sm font-semibold text-base-content/80 mb-2 capitalize'>
                      {dim.key}: <span className='text-primary'>{selectedOptions[dim.key] || '—'}</span>
                    </p>
                    <div className='flex flex-wrap gap-2'>
                      {dim.values.map((value) => {
                        const isSelected = selectedOptions[dim.key] === value;
                        const candidate = variants.find((v) => {
                          const attrs = v.attributes || [];
                          return (
                            attrs.find((a) => a.key === dim.key)?.value === value &&
                            // Match all OTHER already-selected dims (so availability reflects chosen combination)
                            Object.entries(selectedOptions).every(([k, val]) => {
                              if (k === dim.key) return true;
                              return attrs.find((a) => a.key === k)?.value === val;
                            })
                          );
                        });
                        const isAvailable = !!candidate && candidate.quantity > 0;
                        return (
                          <VariantPill
                            key={value}
                            label={value}
                            colorSwatch={dim.key.toLowerCase() === 'color' ? colorToSwatch(value) : undefined}
                            isSelected={isSelected}
                            isAvailable={isAvailable}
                            onClick={() => handlePillClick(dim.key, value)}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Stock hint for non-variant products */}
            {!hasVariants && stockQty !== Infinity && stockQty > 0 && stockQty <= STOCK_THRESHOLD_LOW && (
              <p className='text-xs text-warning font-medium'>Only {stockQty} left in stock</p>
            )}

            {/* Qty + CTAs (desktop inline, mobile sticky) */}
            <div ref={ctaRef} className='space-y-3 pt-4 border-t border-base-content/10'>
              <div className='flex items-center gap-3'>
                <span className='text-sm font-semibold text-base-content/70'>Quantity:</span>
                <QuantityStepper
                  value={quantity}
                  min={1}
                  max={maxQty}
                  onChange={setQuantity}
                  disabled={isOutOfStock}
                />
              </div>

              <div className='flex flex-col sm:flex-row gap-3'>
                <CartComponent
                  productId={parent._id}
                  selectedVariantId={matchedVariant?._id}
                  quantity={quantity}
                  disabled={isOutOfStock}
                  label={isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
                />
                <button
                  type='button'
                  onClick={handleBuyNow}
                  disabled={isOutOfStock}
                  className='btn btn-outline btn-primary rounded-lg w-full sm:w-auto font-semibold'
                >
                  Buy Now
                </button>
              </div>

              <div className='flex items-center gap-3 pt-2'>
                <CompareComponent productId={parent._id} />
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Hi! I'm interested in ${parent.name}`)}`}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='btn btn-success btn-outline rounded-lg w-full sm:w-auto gap-2'
                >
                  💬 WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className='mt-12'>
          <div className='flex border-b border-base-content/10 relative'>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-sm font-semibold transition-colors relative ${
                  activeTab === tab.key
                    ? 'text-primary'
                    : 'text-base-content/60 hover:text-base-content'
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className='absolute left-0 right-0 -bottom-px h-0.5 bg-primary transition-all duration-200' />
                )}
              </button>
            ))}
          </div>

          <div className='py-6'>
            {activeTab === 'specification' && (
              <div>
                <h3 className='text-lg font-semibold mb-4'>Product Specifications</h3>
                {parent.specifications && parent.specifications.length > 0 ? (
                  <SpecificationsTable specifications={parent.specifications} />
                ) : (
                  <p className='text-base-content/60 text-sm'>No specifications provided.</p>
                )}
              </div>
            )}

            {activeTab === 'description' && (
              <div
                className='prose max-w-none leading-relaxed text-base-content/80'
                dangerouslySetInnerHTML={{ __html: parent.description }}
              />
            )}

            {activeTab === 'warranty' && (
              <div className='card bg-base-200/50 border border-base-content/10 rounded-xl p-6'>
                <div className='flex items-start gap-4'>
                  <div className='text-2xl'>🛡️</div>
                  <div>
                    <h3 className='text-lg font-semibold mb-2'>Warranty Coverage</h3>
                    <p className='text-base-content/70 leading-relaxed'>
                      This product is covered by our standard warranty policy. For full details on
                      coverage, claims, and exclusions, please review our{' '}
                      <a href='/warrenty-policy' className='text-primary hover:underline font-medium'>
                        Warranty Policy
                      </a>
                      .
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky bottom CTA on mobile when in-page CTAs scroll out of view */}
      <div
        className={`lg:hidden fixed bottom-0 inset-x-0 z-30 bg-base-100 border-t border-base-content/10 shadow-2xl transition-transform duration-300 ${
          stickyVisible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className='px-4 py-3 flex items-center gap-3'>
          <div className='flex-1 min-w-0'>
            <p className='text-sm font-semibold truncate'>{parent.name}</p>
            <p className='text-base font-bold text-primary'>
              ${discounted ?? activePrice.toFixed(2)}
            </p>
          </div>
          <CartComponent
            productId={parent._id}
            selectedVariantId={matchedVariant?._id}
            quantity={quantity}
            disabled={isOutOfStock}
            label={isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
          />
        </div>
      </div>
    </main>
  );
}

// Map common color names to approximate hex swatches for the variant pill dot.
// Falls back to undefined so the dot simply doesn't render for unknown names.
function colorToSwatch(name: string): string | undefined {
  const k = name.toLowerCase().trim();
  const map: Record<string, string> = {
    black: '#0a0a0a',
    white: '#f5f5f5',
    silver: '#c0c0c0',
    gray: '#808080',
    grey: '#808080',
    gold: '#d4af37',
    rose: '#b76e79',
    pink: '#ffc0cb',
    red: '#dc2626',
    blue: '#2563eb',
    'midnight blue': '#191970',
    'deep blue': '#1e3a8a',
    navy: '#001f3f',
    green: '#16a34a',
    midnight: '#1a1a1a',
    starlight: '#d6cfc4',
    'natural titanium': '#8a7e6e',
    'blue titanium': '#3f4a5a',
    'white titanium': '#e6e1d7',
    'black titanium': '#3a3a3a',
    purple: '#7e3af2',
    yellow: '#facc15',
    orange: '#f97316',
    cosmic: '#1f1f2e',
    graphite: '#383c42',
    sky: '#7dd3fc',
  };
  return map[k];
}
