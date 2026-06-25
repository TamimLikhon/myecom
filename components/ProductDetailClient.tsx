'use client';

import { useState } from 'react';
import Image from 'next/image';
import CartComponent from '@/components/CartComponent';
import CompareComponent from '@/components/CompareComponent';
import VariantSelector from '@/components/VariantSelector';
import SpecificationsTable from '@/components/SpecificationsTable';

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
  imageUrl: string[]; // array for variant images
  attributes?: Attribute[];
  activeOffer?: { discountPercentage: number };
}

interface Specification {
  key: string;
  value: string;
}

interface ProductParent {
  _id: string;
  name: string;
  description: string;
  brand?: string;
  price?: number;
  basePrice?: number;
  salePrice?: number;
  category: { name: string };
  subcategory?: { name: string };
  imageUrl: string; // single string for non-variant product
  hasVariants: boolean;
  specifications: Specification[];
  activeOffer?: {
    offerName: string;
    discountPercentage: number;
    offerstartDate: string;
    offerendDate: string;
  };
}

interface Props {
  parent: ProductParent;
  variants: Variant[];
}

type Tab = 'description' | 'specifications' | 'warranty';

export default function ProductDetailClient({ parent, variants }: Props) {
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(
    variants.length > 0 ? variants[0] : null
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<Tab>('description');
  const [hasMismatch, setHasMismatch] = useState(false);

  const activeProductId = parent._id;

  // Price logic: salePrice takes priority over basePrice
  const basePrice = selectedVariant
    ? (selectedVariant.salePrice || selectedVariant.price)
    : (parent.salePrice || parent.basePrice || parent.price || 0);
  const originalPrice = selectedVariant
    ? (selectedVariant.salePrice ? selectedVariant.price : null)
    : (parent.salePrice ? (parent.basePrice || parent.price) : null);

  const offer = selectedVariant?.activeOffer || parent.activeOffer;
  const discountedPrice = offer
    ? (basePrice * (1 - offer.discountPercentage / 100)).toFixed(2)
    : null;

  const isOutOfStock = selectedVariant ? selectedVariant.quantity === 0 : false;

  // Images: variant has imageUrl as string[], product has imageUrl as string
  const variantImages: string[] = selectedVariant
    ? (Array.isArray(selectedVariant.imageUrl) ? selectedVariant.imageUrl : (selectedVariant.imageUrl ? [selectedVariant.imageUrl as any] : []))
    : [];
  const displayImages = variantImages.length > 0 ? variantImages : (parent.imageUrl ? [parent.imageUrl] : []);
  const displayImage = displayImages[activeImageIdx] || displayImages[0] || null;

  // Reset image index when variant changes
  const handleVariantSelect = (variant: Variant | null, isMismatch: boolean) => {
    setSelectedVariant(variant);
    setHasMismatch(isMismatch);
    setActiveImageIdx(0);
  };

  // Derive selected attributes label from the chosen variant
  const variantLabel = selectedVariant
    ? (selectedVariant.attributes || []).map((a) => `${a.key}: ${a.value}`).join(' · ')
    : '';

  const tabs: { key: Tab; label: string }[] = [
    { key: 'description', label: 'Description' },
    { key: 'specifications', label: 'Specifications' },
    { key: 'warranty', label: 'Warranty' },
  ];

  return (
    <main className="min-h-screen py-12">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-200">
              {displayImage ? (
                <Image
                  key={displayImage}
                  src={displayImage}
                  alt={parent.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-all duration-300"
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-400">No image</div>
              )}
            </div>

            {/* Thumbnail strip (for variant images) */}
            {displayImages.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {displayImages.map((url, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImageIdx(i)}
                    className={`relative w-16 h-16 rounded-lg overflow-hidden ring-2 transition-all ${activeImageIdx === i ? 'ring-primary' : 'ring-base-content/10 hover:ring-primary/50'}`}
                  >
                    <Image src={url} alt={`thumb-${i}`} fill className="object-cover" sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-6">
            <div>
              {parent.category?.name && (
                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
                  {parent.category.name}
                </p>
              )}
              <h1 className="mt-2 text-3xl font-bold">{parent.name}</h1>
              {parent.brand && (
                <p className="text-sm text-base-content/50 mt-0.5">by {parent.brand}</p>
              )}
              {variantLabel && (
                <p className="text-sm text-base-content/60 mt-1">{variantLabel}</p>
              )}
            </div>

            {/* Variant Selector */}
            {variants.length > 0 && (
              <VariantSelector
                variants={variants}
                onSelect={handleVariantSelect}
                defaultVariant={selectedVariant}
              />
            )}

            {/* Price */}
            {hasMismatch ? (
              <p className="text-xl font-semibold text-warning">Not available</p>
            ) : discountedPrice ? (
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-2xl font-bold text-emerald-400">${discountedPrice}</p>
                <p className="text-lg text-base-content/50 line-through">${Number(basePrice).toFixed(2)}</p>
                <span className="badge badge-sm bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  {offer!.discountPercentage}% OFF
                </span>
              </div>
            ) : originalPrice ? (
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-2xl font-bold text-emerald-400">${Number(basePrice).toFixed(2)}</p>
                <p className="text-lg text-base-content/50 line-through">${Number(originalPrice).toFixed(2)}</p>
              </div>
            ) : (
              <p className="text-2xl font-bold">${Number(basePrice).toFixed(2)}</p>
            )}

            {/* Add to Cart + Compare */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-4">
              {isOutOfStock ? (
                <p className="text-error font-semibold text-sm">Out of stock</p>
              ) : (
                <CartComponent
                  productId={activeProductId}
                  selectedColor={''}
                  selectedStorage={''}
                  selectedRegion={''}
                />
              )}
              <CompareComponent productId={activeProductId} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-12">
          <div className="tabs tabs-bordered border-b border-base-content/10">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`tab tab-lg pb-2 ${activeTab === tab.key ? 'tab-active' : ''}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="py-6 min-h-50">
            {activeTab === 'description' && (
              <div
                className="prose max-w-none leading-relaxed text-base-content/80"
                dangerouslySetInnerHTML={{ __html: parent.description }}
              />
            )}

            {activeTab === 'specifications' && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Product Specifications</h3>
                <SpecificationsTable specifications={parent.specifications} />
              </div>
            )}

            {activeTab === 'warranty' && (
              <div className="card bg-base-200/50 border border-base-content/10 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="text-2xl">🛡️</div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Warranty Coverage</h3>
                    <p className="text-base-content/70 leading-relaxed">
                      This product is covered by our standard warranty policy. For full details on
                      coverage, claims, and exclusions, please review our{' '}
                      <a href="/warrenty-policy" className="text-primary hover:underline font-medium">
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
    </main>
  );
}
