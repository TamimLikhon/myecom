'use client';

import Image from 'next/image';
import { FaChevronDown, FaChevronUp, FaTrash, FaUpload, FaPlus, FaTimes } from 'react-icons/fa';
import { useState } from 'react';

export interface VariantEntry {
  id: string;
  name: string;
  attributes: { key: string; value: string }[];
  price: number;
  salePrice?: number;
  quantity: number;
  imageFiles: File[];
  imagePreviews: string[]; // existing URLs from server
}

interface Props {
  variant: VariantEntry;
  index: number;
  onChange: (variant: VariantEntry) => void;
  onRemove: () => void;
}

export default function VariantCard({ variant, index, onChange, onRemove }: Props) {
  const [expanded, setExpanded] = useState(true);

  const inputClasses =
    'w-full rounded-lg bg-base-300/50 border border-base-content/10 px-3 py-2 text-xs placeholder:text-base-content/40 focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 outline-none';

  const update = (field: keyof VariantEntry, value: any) => {
    onChange({ ...variant, [field]: value });
  };

  // Dynamic Attributes
  const addAttribute = () => update('attributes', [...(variant.attributes || []), { key: '', value: '' }]);
  const removeAttribute = (i: number) => update('attributes', variant.attributes.filter((_, idx) => idx !== i));
  const updateAttribute = (i: number, field: 'key' | 'value', val: string) => {
    update('attributes', variant.attributes.map((a, idx) => (idx === i ? { ...a, [field]: val } : a)));
  };

  // Multiple Images
  const handleImagesChange = (files: FileList | null) => {
    if (!files) return;
    update('imageFiles', [...(variant.imageFiles || []), ...Array.from(files)]);
  };
  const removeNewImage = (i: number) => update('imageFiles', (variant.imageFiles || []).filter((_, idx) => idx !== i));
  const removeExistingImage = (i: number) => update('imagePreviews', (variant.imagePreviews || []).filter((_, idx) => idx !== i));

  const attrSummary = (variant.attributes || [])
    .filter((a) => a.key && a.value)
    .map((a) => `${a.key}: ${a.value}`)
    .join(' · ');
  const summary = attrSummary
    ? `${variant.name || `Variant #${index + 1}`} | ${attrSummary} | $${variant.price || 0}`
    : variant.name || `Variant #${index + 1} — no details yet`;

  return (
    <div className="rounded-xl border border-base-content/10 bg-base-200/30 overflow-hidden">
      {/* Header */}
      <button
        type="button"
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-base-200/50 transition-colors text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="badge badge-sm badge-primary rounded font-mono">{index + 1}</span>
        <span className="text-sm font-medium text-base-content/80 flex-1 truncate">{summary}</span>
        {expanded ? (
          <FaChevronUp className="w-3 h-3 text-base-content/40 flex-shrink-0" />
        ) : (
          <FaChevronDown className="w-3 h-3 text-base-content/40 flex-shrink-0" />
        )}
      </button>

      {/* Body */}
      {expanded && (
        <div className="px-4 pb-4 pt-2 space-y-4 border-t border-base-content/5">
          {/* Variant Name */}
          <label className="form-control gap-1">
            <span className="text-xs font-medium text-base-content/60">
              Variant Name <span className="text-error">*</span>
            </span>
            <input
              className={inputClasses}
              placeholder="e.g. JP Edition"
              value={variant.name}
              onChange={(e) => update('name', e.target.value)}
            />
          </label>

          {/* Dynamic Attributes */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-base-content/60">Attributes</span>
            {(variant.attributes || []).map((attr, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  className="input input-bordered input-xs rounded-lg w-2/5 bg-base-300/50 text-xs"
                  placeholder="Key (e.g. Color)"
                  value={attr.key}
                  onChange={(e) => updateAttribute(i, 'key', e.target.value)}
                />
                <input
                  className="input input-bordered input-xs rounded-lg flex-1 bg-base-300/50 text-xs"
                  placeholder="Value (e.g. Midnight Black)"
                  value={attr.value}
                  onChange={(e) => updateAttribute(i, 'value', e.target.value)}
                />
                <button type="button" className="btn btn-xs btn-ghost text-error" onClick={() => removeAttribute(i)}>
                  <FaTimes className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-xs btn-ghost rounded-lg gap-1" onClick={addAttribute}>
              <FaPlus className="w-3 h-3" /> Add Attribute
            </button>
          </div>

          {/* Price, Sale Price & Quantity */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">
                Price <span className="text-error">*</span>
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 text-xs">$</span>
                <input
                  type="number" step="0.01" min="0"
                  className={`${inputClasses} pl-6`}
                  value={variant.price || ''}
                  onChange={(e) => update('price', Number(e.target.value))}
                />
              </div>
            </label>
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">Sale Price</span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 text-xs">$</span>
                <input
                  type="number" step="0.01" min="0"
                  className={`${inputClasses} pl-6`}
                  value={variant.salePrice || ''}
                  onChange={(e) => update('salePrice', e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>
            </label>
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">
                Quantity <span className="text-error">*</span>
              </span>
              <input
                type="number" min="0"
                className={inputClasses}
                value={variant.quantity || ''}
                onChange={(e) => update('quantity', Number(e.target.value))}
              />
            </label>
          </div>

          {/* Multiple Images */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-base-content/60">Images (multiple)</span>
            <div className="flex flex-wrap gap-2">
              {/* Existing server images */}
              {(variant.imagePreviews || []).map((url, i) => (
                <div key={`existing-${i}`} className="relative w-14 h-14 rounded-lg overflow-hidden ring-1 ring-base-content/10 group">
                  <Image src={url} alt={`img-${i}`} fill className="object-cover" />
                  <button
                    type="button"
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    onClick={() => removeExistingImage(i)}
                  >
                    <FaTimes className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
              {/* New file previews */}
              {(variant.imageFiles || []).map((file, i) => (
                <div key={`new-${i}`} className="relative w-14 h-14 rounded-lg overflow-hidden ring-1 ring-primary/40 group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={URL.createObjectURL(file)} alt={`new-${i}`} className="object-cover w-full h-full" />
                  <button
                    type="button"
                    className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    onClick={() => removeNewImage(i)}
                  >
                    <FaTimes className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
              {/* Upload trigger */}
              <label className="w-14 h-14 rounded-lg border border-dashed border-base-content/20 flex items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                <FaUpload className="w-4 h-4 text-base-content/40" />
                <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleImagesChange(e.target.files)} />
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Remove button */}
      <div className="px-4 pb-3 flex justify-end">
        <button type="button" className="btn btn-xs btn-ghost rounded-lg text-error hover:bg-error/10" onClick={onRemove}>
          <FaTrash className="w-3 h-3" /> Remove
        </button>
      </div>
    </div>
  );
}
