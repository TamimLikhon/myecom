'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { FaChevronDown, FaChevronUp, FaTrash, FaUpload } from 'react-icons/fa';

export interface VariantEntry {
  id: string;
  name: string;
  color: string;
  storage: string;
  price: number;
  quantity: number;
  imageFile: File | null;
  imagePreview: string | null;
  message: string;
}

interface Props {
  variant: VariantEntry;
  index: number;
  onChange: (variant: VariantEntry) => void;
  onRemove: () => void;
}

export default function VariantCard({ variant, index, onChange, onRemove }: Props) {
  const [expanded, setExpanded] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const inputClasses =
    'w-full rounded-lg bg-base-300/50 border border-base-content/10 px-3 py-2 text-xs placeholder:text-base-content/40 focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 outline-none';

  useEffect(() => {
    let url: string | null = null;
    if (variant.imageFile) {
      url = URL.createObjectURL(variant.imageFile);
      setPreviewUrl(url);
    } else if (variant.imagePreview) {
      setPreviewUrl(variant.imagePreview);
    } else {
      setPreviewUrl(null);
    }
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [variant.imageFile, variant.imagePreview]);

  const update = (field: keyof VariantEntry, value: any) => {
    onChange({ ...variant, [field]: value });
  };

  const handleImageChange = (file: File | null) => {
    onChange({ ...variant, imageFile: file, imagePreview: null });
  };

  const summaryParts = [variant.name, variant.color, variant.storage].filter(Boolean);
  const summary =
    summaryParts.length > 0
      ? `${summaryParts.join(' · ')} | $${variant.price || 0} | Qty: ${variant.quantity || 0}`
      : `Variant #${index + 1} — no details yet`;

  return (
    <div className="rounded-xl border border-base-content/10 bg-base-200/30 overflow-hidden">
      {/* Header */}
      <button
        type="button"
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-base-200/50 transition-colors text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <span className="badge badge-sm badge-primary rounded font-mono">{index + 1}</span>
        <span className="text-sm font-medium text-base-content/80 flex-1 truncate">
          {summary}
        </span>
        {expanded ? (
          <FaChevronUp className="w-3 h-3 text-base-content/40 flex-shrink-0" />
        ) : (
          <FaChevronDown className="w-3 h-3 text-base-content/40 flex-shrink-0" />
        )}
      </button>

      {/* Body */}
      {expanded && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-base-content/5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">Variant Name</span>
              <input
                className={inputClasses}
                placeholder="e.g. JP"
                value={variant.name}
                onChange={(e) => update('name', e.target.value)}
              />
            </label>
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">Color</span>
              <input
                className={inputClasses}
                placeholder="e.g. Cosmic Orange"
                value={variant.color}
                onChange={(e) => update('color', e.target.value)}
              />
            </label>
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">Storage</span>
              <input
                className={inputClasses}
                placeholder="e.g. 128GB"
                value={variant.storage}
                onChange={(e) => update('storage', e.target.value)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">
                Price <span className="text-error">*</span>
              </span>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 text-xs">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  className={`${inputClasses} pl-6`}
                  value={variant.price || ''}
                  onChange={(e) => update('price', Number(e.target.value))}
                />
              </div>
            </label>
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">
                Quantity <span className="text-error">*</span>
              </span>
              <input
                type="number"
                min="0"
                className={inputClasses}
                value={variant.quantity || ''}
                onChange={(e) => update('quantity', Number(e.target.value))}
              />
            </label>
            <label className="form-control gap-1">
              <span className="text-xs font-medium text-base-content/60">Image</span>
              <div className="flex items-center gap-2">
                <label className="btn btn-xs btn-ghost rounded-lg cursor-pointer gap-1 flex-shrink-0">
                  <FaUpload className="w-3 h-3" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageChange(e.target.files?.[0] || null)}
                  />
                </label>
                {previewUrl && (
                  <div className="relative w-9 h-9 rounded-lg overflow-hidden ring-1 ring-base-content/10 flex-shrink-0">
                    <Image src={previewUrl} alt="preview" fill className="object-cover" />
                  </div>
                )}
              </div>
            </label>
          </div>

          <label className="form-control gap-1">
            <span className="text-xs font-medium text-base-content/60">Message</span>
            <input
              className={inputClasses}
              placeholder="Admin note"
              value={variant.message}
              onChange={(e) => update('message', e.target.value)}
            />
          </label>
        </div>
      )}

      {/* Remove button */}
      <div className="px-4 pb-3 flex justify-end">
        <button
          type="button"
          className="btn btn-xs btn-ghost rounded-lg text-error hover:bg-error/10"
          onClick={onRemove}
        >
          <FaTrash className="w-3 h-3" /> Remove
        </button>
      </div>
    </div>
  );
}
