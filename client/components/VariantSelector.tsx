'use client';

import { useMemo, useState, useEffect, useRef } from 'react';

interface Attribute {
  key: string;
  value: string;
}

interface VariantData {
  _id: string;
  name?: string;
  price: number;
  salePrice?: number;
  quantity: number;
  imageUrl: string;
  attributes?: Attribute[];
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

export default function VariantSelector({ variants, onSelect, defaultVariant }: Props) {
  // Store onSelect in a ref to avoid it being a useEffect dependency
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  });

  // Collect all unique attribute keys across all variants
  const attributeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const v of variants) {
      for (const attr of v.attributes || []) {
        if (attr.key) keys.add(attr.key);
      }
    }
    return Array.from(keys);
  }, [variants]);

  // Map of key → available values
  const attributeValues = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const key of attributeKeys) {
      const values = new Set<string>();
      for (const v of variants) {
        const attr = (v.attributes || []).find((a) => a.key === key);
        if (attr?.value) values.add(attr.value);
      }
      map[key] = Array.from(values);
    }
    return map;
  }, [variants, attributeKeys]);

  // Track selected values per attribute key
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    if (defaultVariant) {
      const initial: Record<string, string> = {};
      for (const attr of defaultVariant.attributes || []) {
        if (attr.key) initial[attr.key] = attr.value;
      }
      return initial;
    }
    return {};
  });

  // Find the variant matching all selected attribute values
  const matchingVariant = useMemo(() => {
    const keys = Object.keys(selected);
    if (keys.length === 0) return null;
    return (
      variants.find((v) =>
        keys.every((key) => {
          const attr = (v.attributes || []).find((a) => a.key === key);
          return attr?.value === selected[key];
        })
      ) || null
    );
  }, [selected, variants]);

  const isMismatch = Object.keys(selected).length > 0 && !matchingVariant;

  // Notify parent when variant changes — using ref avoids cascading re-renders
  useEffect(() => {
    onSelectRef.current(matchingVariant, isMismatch);
  }, [matchingVariant, isMismatch]);

  if (attributeKeys.length === 0) return null;

  return (
    <div className="space-y-4">
      {attributeKeys.map((key) => {
        const values = attributeValues[key];
        if (!values || values.length === 0) return null;
        return (
          <div key={key}>
            <p className="text-sm font-semibold text-base-content/80 mb-2">{capitalize(key)}</p>
            <div className="flex flex-wrap gap-2">
              {values.map((value) => {
                const isSelected = selected[key] === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setSelected((prev) => ({ ...prev, [key]: value }))}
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

      {attributeKeys.length > 0 && (
        <div className="min-h-5 leading-5">
          {matchingVariant && matchingVariant.quantity === 0 && (
            <span className="text-error text-sm font-medium">Out of stock</span>
          )}
          {isMismatch && (
            <span className="text-warning text-sm font-medium">This combination is not available</span>
          )}
        </div>
      )}
    </div>
  );
}
