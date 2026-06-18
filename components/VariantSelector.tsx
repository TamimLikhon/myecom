'use client';

import { useMemo, useState, useEffect } from 'react';

interface VariantData {
  _id: string;
  productName?: string;
  name?: string;
  color?: string;
  storage?: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variationAttributes?: Record<string, string>;
  activeOffer?: { discountPercentage: number };
}

interface Props {
  variants: VariantData[];
  onSelect: (variant: VariantData | null, isMismatch: boolean) => void;
  defaultVariant?: VariantData | null;
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function getAttr(v: VariantData, key: string): string | undefined {
  if (v.variationAttributes) {
    const match = Object.entries(v.variationAttributes).find(
      ([k]) => k.toLowerCase() === key.toLowerCase()
    );
    if (match) return String(match[1]);
  }
  const direct = (v as any)[key] ?? (v as any)[key.toLowerCase()];
  return direct ? String(direct) : undefined;
}

const DISPLAY_ATTRS = ['color', 'storage', 'name', 'region', 'variant'];

export default function VariantSelector({ variants, onSelect, defaultVariant }: Props) {
  const attributeNames = useMemo(() => {
    const available = new Set<string>();
    for (const v of variants) {
      for (const attr of DISPLAY_ATTRS) {
        const val = getAttr(v, attr);
        if (val) available.add(attr);
      }
    }
    return Array.from(available);
  }, [variants]);

  const [selected, setSelected] = useState<Record<string, string>>(() => {
    if (defaultVariant) {
      const attrs: Record<string, string> = {};
      for (const attr of attributeNames) {
        const val = getAttr(defaultVariant, attr);
        if (val) attrs[attr] = val;
      }
      return attrs;
    }
    return {};
  });

  const matchingVariant = useMemo(() => {
    const keys = Object.keys(selected);
    if (keys.length === 0) return null;
    return variants.find((v) =>
      keys.every((key) => {
        const val = getAttr(v, key);
        return val === selected[key];
      })
    ) || null;
  }, [selected, variants]);

  const isMismatch = Object.keys(selected).length > 0 && !matchingVariant;

  useEffect(() => {
    onSelect(matchingVariant, isMismatch);
  }, [matchingVariant, isMismatch, onSelect]);

  const attributeValues = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const attr of attributeNames) {
      const values = new Set<string>();
      for (const v of variants) {
        const val = getAttr(v, attr);
        if (val) values.add(val);
      }
      map[attr] = Array.from(values);
    }
    return map;
  }, [variants, attributeNames]);

  if (attributeNames.length === 0) return null;

  return (
    <div className="space-y-4">
      {attributeNames.map((attrName) => {
        const values = attributeValues[attrName];
        if (!values || values.length === 0) return null;

        return (
          <div key={attrName}>
            <p className="text-sm font-semibold text-base-content/80 mb-2">
              {capitalize(attrName)}
            </p>
            <div className="flex flex-wrap gap-2">
              {values.map((value) => {
                const isSelected = selected[attrName] === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSelected((prev) => ({ ...prev, [attrName]: value }))}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                      isSelected
                        ? 'bg-primary/20 border-primary text-primary shadow-sm'
                        : 'bg-base-200 border-base-content/20 hover:border-primary/50 hover:bg-base-300 text-base-content'
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {attributeNames.length > 0 && (
        <div className="min-h-5 leading-5">
          {matchingVariant && matchingVariant.quantity === 0 && (
            <span className="text-error text-sm font-medium">Out of stock</span>
          )}
        </div>
      )}
    </div>
  );
}
