'use client';

import { useState } from 'react';
import { FaSave, FaTimes, FaEdit, FaTrash } from 'react-icons/fa';

interface Variant {
  _id: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variationAttributes: Record<string, string>;
}

interface Props {
  variant: Variant;
  onSave: (id: string, data: { price: number; quantity: number; imageUrl: string; variationAttributes: Record<string, string> }) => void;
  onDelete: (id: string) => void;
}

export default function VariantRow({ variant, onSave, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState(variant.price);
  const [quantity, setQuantity] = useState(variant.quantity);
  const [imageUrl, setImageUrl] = useState(variant.imageUrl || '');
  const [attrsText, setAttrsText] = useState(
    JSON.stringify(variant.variationAttributes || {})
  );

  const handleSave = () => {
    let attrs = {};
    try {
      attrs = JSON.parse(attrsText);
    } catch {
      // Keep current attrs
    }
    onSave(variant._id, { price, quantity, imageUrl, variationAttributes: attrs });
    setEditing(false);
  };

  if (editing) {
    return (
      <tr className="bg-base-200/50">
        <td className="py-2 px-3">
          <input
            className="input input-bordered input-sm rounded w-full"
            value={attrsText}
            onChange={(e) => setAttrsText(e.target.value)}
            placeholder='{"Color":"Black","Storage":"128GB"}'
          />
        </td>
        <td className="py-2 px-3">
          <input
            className="input input-bordered input-sm rounded w-20"
            type="number"
            step="0.01"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
        </td>
        <td className="py-2 px-3">
          <input
            className="input input-bordered input-sm rounded w-16"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </td>
        <td className="py-2 px-3">
          <input
            className="input input-bordered input-sm rounded w-full"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL"
          />
        </td>
        <td className="py-2 px-3">
          <div className="flex gap-1">
            <button className="btn btn-sm btn-success rounded" onClick={handleSave}>
              <FaSave className="w-3 h-3" />
            </button>
            <button className="btn btn-sm btn-ghost rounded" onClick={() => setEditing(false)}>
              <FaTimes className="w-3 h-3" />
            </button>
          </div>
        </td>
      </tr>
    );
  }

  const attrValues = Object.values(variant.variationAttributes || {}).join(' · ');

  return (
    <tr className="hover:bg-base-200/30">
      <td className="py-2 px-3 text-sm text-base-content/80">{attrValues || '—'}</td>
      <td className="py-2 px-3 text-sm font-semibold text-success">${Number(variant.price).toFixed(2)}</td>
      <td className="py-2 px-3">
        <span
          className={`badge badge-sm rounded text-xs ${
            Number(variant.quantity) > 10
              ? 'badge-success'
              : Number(variant.quantity) > 0
                ? 'badge-warning'
                : 'badge-error'
          }`}
        >
          {variant.quantity > 0 ? variant.quantity : 'OOS'}
        </span>
      </td>
      <td className="py-2 px-3">
        {variant.imageUrl ? (
          <span className="text-xs text-base-content/50">✓</span>
        ) : (
          <span className="text-xs text-base-content/30">—</span>
        )}
      </td>
      <td className="py-2 px-3">
        <div className="flex gap-1">
          <button className="btn btn-xs btn-ghost rounded" onClick={() => setEditing(true)}>
            <FaEdit className="w-3 h-3" />
          </button>
          <button className="btn btn-xs btn-ghost rounded text-error" onClick={() => onDelete(variant._id)}>
            <FaTrash className="w-3 h-3" />
          </button>
        </div>
      </td>
    </tr>
  );
}
