'use client';

import { useState } from 'react';
import { FaTimes, FaPlus, FaMagic } from 'react-icons/fa';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (attributes: Record<string, string[]>) => void;
}

export default function GenerateVariantsModal({ isOpen, onClose, onGenerate }: Props) {
  const [attrPairs, setAttrPairs] = useState<{ key: string; values: string }[]>([
    { key: '', values: '' },
    { key: '', values: '' },
  ]);

  if (!isOpen) return null;

  const addRow = () => {
    setAttrPairs([...attrPairs, { key: '', values: '' }]);
  };

  const removeRow = (i: number) => {
    if (attrPairs.length <= 1) return;
    setAttrPairs(attrPairs.filter((_, idx) => idx !== i));
  };

  const updateRow = (i: number, field: 'key' | 'values', value: string) => {
    const next = [...attrPairs];
    next[i] = { ...next[i], [field]: value };
    setAttrPairs(next);
  };

  const handleGenerate = () => {
    const attributes: Record<string, string[]> = {};
    for (const pair of attrPairs) {
      const key = pair.key.trim();
      const values = pair.values
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      if (key && values.length > 0) {
        attributes[key] = values;
      }
    }
    if (Object.keys(attributes).length === 0) return;
    onGenerate(attributes);
    onClose();
  };

  const totalCombos = attrPairs.reduce((acc, pair) => {
    const vals = pair.values.split(',').map((v) => v.trim()).filter(Boolean);
    return vals.length > 0 ? acc * vals.length : acc;
  }, 1);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative card bg-base-100 border border-base-content/10 shadow-2xl rounded-2xl w-full max-w-lg mx-4">
        <div className="card-body p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-primary/10">
                <FaMagic className="w-4 h-4 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Generate Variants</h3>
            </div>
            <button className="btn btn-sm btn-ghost rounded-lg" onClick={onClose}>
              <FaTimes className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-base-content/60 mb-4">
            Define attributes and their values. All combinations will be generated.
          </p>

          <div className="space-y-3">
            {attrPairs.map((pair, i) => (
              <div key={i} className="flex gap-2 items-start">
                <input
                  className="input input-bordered input-sm rounded-lg w-1/3"
                  placeholder="e.g. Color"
                  value={pair.key}
                  onChange={(e) => updateRow(i, 'key', e.target.value)}
                />
                <input
                  className="input input-bordered input-sm rounded-lg flex-1"
                  placeholder="Red, Blue, Green"
                  value={pair.values}
                  onChange={(e) => updateRow(i, 'values', e.target.value)}
                />
                <button
                  className="btn btn-sm btn-ghost rounded-lg text-error"
                  disabled={attrPairs.length <= 1}
                  onClick={() => removeRow(i)}
                >
                  <FaTimes className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>

          <button
            className="btn btn-sm btn-ghost rounded-lg mt-2 w-fit"
            onClick={addRow}
          >
            <FaPlus className="w-3 h-3" /> Add attribute
          </button>

          {totalCombos > 0 && (
            <p className="text-sm text-base-content/50 mt-2">
              Will generate <span className="font-semibold text-primary">{totalCombos}</span> variant{totalCombos !== 1 ? 's' : ''}
            </p>
          )}

          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-base-content/10">
            <button className="btn btn-ghost rounded-lg" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary rounded-lg" onClick={handleGenerate}>
              <FaMagic className="w-4 h-4" /> Generate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
