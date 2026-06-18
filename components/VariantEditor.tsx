'use client';

import { FaPlus } from 'react-icons/fa';
import VariantCard from './VariantCard';
import type { VariantEntry } from './VariantCard';

interface Props {
  variants: VariantEntry[];
  onChange: (variants: VariantEntry[]) => void;
}

export type { VariantEntry } from './VariantCard';

export default function VariantEditor({ variants, onChange }: Props) {
  const addVariant = () => {
    onChange([
      ...variants,
      {
        id: crypto.randomUUID(),
        name: '',
        color: '',
        storage: '',
        price: 0,
        quantity: 0,
        imageFile: null,
        imagePreview: null,
        message: '',
      },
    ]);
  };

  const removeVariant = (id: string) => {
    onChange(variants.filter((v) => v.id !== id));
  };

  const updateVariant = (id: string, updated: VariantEntry) => {
    onChange(variants.map((v) => (v.id === id ? updated : v)));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-base-content/80">Variants</span>
        <button
          type="button"
          className="btn btn-xs btn-primary btn-outline rounded-lg gap-1"
          onClick={addVariant}
        >
          <FaPlus className="w-3 h-3" /> Add Variant
        </button>
      </div>

      {variants.length === 0 ? (
        <div className="card bg-base-200/30 border border-dashed border-base-content/20 rounded-xl">
          <div className="card-body py-6 text-center">
            <p className="text-sm text-base-content/50">
              No variants added. Add variants to sell this product with different colors, storage, or prices.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {variants.map((variant, i) => (
            <VariantCard
              key={variant.id}
              variant={variant}
              index={i}
              onChange={(updated) => updateVariant(variant.id, updated)}
              onRemove={() => removeVariant(variant.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
