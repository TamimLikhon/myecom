'use client';

import { useMemo, useState } from 'react';

interface Variant {
  _id: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variationAttributes: Record<string, string>;
  activeOffer?: {
    discountPercentage: number;
  };
}

interface Props {
  variants: Variant[];
  onSelect: (variant: Variant | null) => void;
  defaultVariant?: Variant | null;
}

export default function VariantSelector({ variants, onSelect, defaultVariant }: Props) {
  const attributeNames = useMemo(() => {
    const names = new Set<string>();
    variants.forEach((v) => {
      if (v.variationAttributes) {
        Object.keys(v.variationAttributes).forEach((k) => names.add(k));
      }
    });
    return Array.from(names);
  }, [variants]);

  const [selected, setSelected] = useState<Record<string, string>>(() => {
    if (defaultVariant?.variationAttributes) return { ...defaultVariant.variationAttributes };
    return {};
  });

  if (attributeNames.length === 0) return null;

  const attributeValues = useMemo(() => {
    const map: Record<string, string[]> = {};
    attributeNames.forEach((name) => {
      const values = new Set<string>();
      variants.forEach((v) => {
        if (v.variationAttributes?.[name]) values.add(v.variationAttributes[name]);
      });
      map[name] = Array.from(values);
    });
    return map;
  }, [variants, attributeNames]);

  const matchingVariant = useMemo(() => {
    const selectedKeys = Object.keys(selected);
    if (selectedKeys.length === 0) {
      onSelect(null);
      return null;
    }
    const match = variants.find((v) => {
      if (!v.variationAttributes) return false;
      return selectedKeys.every((key) => v.variationAttributes[key] === selected[key]);
    });
    onSelect(match || null);
    return match || null;
  }, [selected, variants, onSelect]);

  const handleSelect = (attrName: string, value: string) => {
    setSelected((prev) => {
      const next = { ...prev, [attrName]: value };
      // Filter to only selected attribute names that have entries
      return Object.fromEntries(
        Object.entries(next).filter(([, v]) => v)
      );
    });
  };

  return (
    <div className="space-y-4">
      {attributeNames.map((attrName) => (
        <div key={attrName}>
          <p className="text-sm font-semibold text-base-content/80 mb-2">{attrName}</p>
          <div className="flex flex-wrap gap-2">
            {attributeValues[attrName].map((value) => {
              const isSelected = selected[attrName] === value;
              // Check if this value has any available variant given other selections
              const otherSelections = Object.entries(selected).filter(([k]) => k !== attrName);
              const isAvailable = variants.some((v) => {
                if (!v.variationAttributes || v.variationAttributes[attrName] !== value) return false;
                return otherSelections.every(([k, val]) => v.variationAttributes[k] === val);
              });

              return (
                <button
                  key={value}
                  onClick={() => handleSelect(attrName, value)}
                  disabled={!isAvailable}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 border ${
                    isSelected
                      ? 'bg-primary/20 border-primary text-primary'
                      : isAvailable
                        ? 'bg-base-200 border-base-content/20 hover:border-primary/50 text-base-content'
                        : 'bg-base-200/50 border-base-content/10 text-base-content/30 cursor-not-allowed'
                  }`}
                >
                  {value}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {matchingVariant && matchingVariant.quantity === 0 && (
        <p className="text-error text-sm font-medium">Out of stock</p>
      )}
    </div>
  );
}
