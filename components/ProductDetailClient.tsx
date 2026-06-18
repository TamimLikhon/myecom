'use client';

import { useState } from 'react';
import Image from 'next/image';
import CartComponent from '@/components/CartComponent';
import CompareComponent from '@/components/CompareComponent';
import VariantSelector from '@/components/VariantSelector';
import SpecificationsTable from '@/components/SpecificationsTable';

interface Variant {
  _id: string;
  productName?: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variationAttributes?: Record<string, string>;
  activeOffer?: { discountPercentage: number };
}

interface Specification {
  name: string;
  value: string;
}

interface ProductParent {
  _id: string;
  productName: string;
  description: string;
  shortDescription: string;
  price: number;
  category: { name: string };
  imageUrl: string;
  isParent: boolean;
  specifications: Specification[];
  colorImages?: { color: string; urls: string[] }[];
  storages?: string[];
  regions?: string[];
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
  const [selectedColorIdx, setSelectedColorIdx] = useState<number>(0);
  const [selectedStorage, setSelectedStorage] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [activeTab, setActiveTab] = useState<Tab>('description');
  const [hasMismatch, setHasMismatch] = useState(false);

  const activeProductId = parent._id;
  const basePrice = selectedVariant?.price ?? parent.price;
  const defaultImage =
    variants.length > 0 ? (variants[0].imageUrl || parent.imageUrl) : parent.imageUrl;
  const displayImage =
    selectedVariant?.imageUrl
    || (selectedColorIdx != null && parent.colorImages?.[selectedColorIdx]?.urls?.[0])
    || defaultImage;
  const offer = selectedVariant?.activeOffer || parent.activeOffer;
  const isOutOfStock = selectedVariant ? selectedVariant.quantity === 0 : false;

  const derivedColor = selectedVariant?.variationAttributes?.Color || selectedVariant?.variationAttributes?.color || '';
  const derivedStorage = selectedVariant?.variationAttributes?.Storage || selectedVariant?.variationAttributes?.storage || '';
  const derivedRegion = selectedVariant?.variationAttributes?.Region || selectedVariant?.variationAttributes?.region || '';

  const selectedColor = parent.colorImages?.[selectedColorIdx]?.color || derivedColor;
  const effectiveStorage = selectedStorage || derivedStorage;
  const effectiveRegion = selectedRegion || derivedRegion;

  const discountedPrice = offer
    ? (basePrice * (1 - offer.discountPercentage / 100)).toFixed(2)
    : null;

  const tabs: { key: Tab; label: string }[] = [
    { key: 'description', label: 'Description' },
    { key: 'specifications', label: 'Specifications' },
    { key: 'warranty', label: 'Warranty' },
  ];

  return (
    <main className="min-h-screen py-12">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          {/* Image */}
          <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-200">
            {displayImage ? (
              <Image
                key={displayImage}
                src={displayImage}
                alt={parent.productName}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-all duration-300"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">
                No image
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
              <h1 className="mt-2 text-3xl font-bold">{parent.productName}</h1>
              {selectedVariant && (
                <p className="text-sm text-base-content/60 mt-1">
                  {Object.values(selectedVariant.variationAttributes || {}).join(' · ')}
                </p>
              )}
            </div>

            {/* Variant Selector */}
            <VariantSelector
              variants={variants}
              onSelect={(variant, isMismatch) => {
                setSelectedVariant(variant);
                setHasMismatch(isMismatch);
              }}
              defaultVariant={selectedVariant}
            />

            {/* Color Gallery */}
            {parent.colorImages && parent.colorImages.length > 0 && (
              <div className="space-y-2">
                <span className="text-sm font-medium text-base-content/70">Colors</span>
                <div className="flex flex-wrap gap-2">
                  {parent.colorImages.map((ci, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedColorIdx(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        selectedColorIdx === idx
                          ? 'border-primary bg-primary/20 text-primary'
                          : 'border-base-content/20 hover:border-primary/50'
                      }`}
                    >
                      {ci.color}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 overflow-x-auto py-1">
                  {parent.colorImages[selectedColorIdx]?.urls.map((url, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        const activeColor = parent.colorImages![selectedColorIdx];
                        if (activeColor?.urls?.[i]) {
                          setSelectedColorIdx(selectedColorIdx);
                        }
                      }}
                      className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 ring-1 ring-base-content/10 hover:ring-primary/50 transition-all"
                    >
                      <Image
                        src={url}
                        alt={`${parent.colorImages![selectedColorIdx].color} ${i + 1}`}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Storage */}
            {parent.storages && parent.storages.length > 0 && (
              <div className="space-y-2">
                <span className="text-sm font-medium text-base-content/70">Storage</span>
                <div className="flex flex-wrap gap-2">
                  {parent.storages.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedStorage(s === selectedStorage ? '' : s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        selectedStorage === s
                          ? 'border-primary bg-primary/20 text-primary'
                          : 'border-base-content/20 hover:border-primary/50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Region */}
            {parent.regions && parent.regions.length > 0 && (
              <div className="space-y-2">
                <span className="text-sm font-medium text-base-content/70">Region</span>
                <div className="flex flex-wrap gap-2">
                  {parent.regions.map((r) => (
                    <button
                      key={r}
                      onClick={() => setSelectedRegion(r === selectedRegion ? '' : r)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                        selectedRegion === r
                          ? 'border-primary bg-primary/20 text-primary'
                          : 'border-base-content/20 hover:border-primary/50'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Price */}
            {hasMismatch ? (
              <p className="text-xl font-semibold text-warning">Not available</p>
            ) : discountedPrice ? (
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-2xl font-bold text-emerald-400">${discountedPrice}</p>
                <p className="text-lg text-base-content/50 line-through">${basePrice}</p>
                <span className="badge badge-sm bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                  {offer!.discountPercentage}% OFF
                </span>
              </div>
            ) : (
              <p className="text-2xl font-bold">${basePrice.toFixed(2)}</p>
            )}

            {/* Add to Cart + Compare */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-4">
              {isOutOfStock ? (
                <p className="text-error font-semibold text-sm">Out of stock</p>
              ) : (
                <CartComponent
                  productId={activeProductId}
                  selectedColor={selectedColor}
                  selectedStorage={effectiveStorage}
                  selectedRegion={effectiveRegion}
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
                className={`tab tab-lg pb-2 ${
                  activeTab === tab.key ? 'tab-active' : ''
                }`}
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
                      <a
                        href="/warrenty-policy"
                        className="text-primary hover:underline font-medium"
                      >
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
