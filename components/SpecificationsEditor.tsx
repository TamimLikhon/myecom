'use client';

import { FaPlus, FaTimes } from 'react-icons/fa';

interface Spec {
  name: string;
  value: string;
}

interface Props {
  specs: Spec[];
  onChange: (specs: Spec[]) => void;
}

export default function SpecificationsEditor({ specs, onChange }: Props) {
  const addRow = () => {
    onChange([...specs, { name: '', value: '' }]);
  };

  const removeRow = (index: number) => {
    onChange(specs.filter((_, i) => i !== index));
  };

  const updateRow = (index: number, field: 'name' | 'value', val: string) => {
    const next = specs.map((s, i) =>
      i === index ? { ...s, [field]: val } : s
    );
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {specs.length === 0 && (
        <p className="text-sm text-base-content/40 py-2">No specifications yet.</p>
      )}
      {specs.map((spec, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input
            className="input input-bordered input-sm rounded-lg w-2/5 bg-base-200"
            placeholder="Name (e.g. Display)"
            value={spec.name}
            onChange={(e) => updateRow(i, 'name', e.target.value)}
          />
          <input
            className="input input-bordered input-sm rounded-lg flex-1 bg-base-200"
            placeholder='Value (e.g. 6.7" OLED)'
            value={spec.value}
            onChange={(e) => updateRow(i, 'value', e.target.value)}
          />
          <button
            type="button"
            className="btn btn-sm btn-ghost rounded-lg text-error"
            onClick={() => removeRow(i)}
          >
            <FaTimes className="w-3 h-3" />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn btn-sm btn-ghost rounded-lg gap-1"
        onClick={addRow}
      >
        <FaPlus className="w-3 h-3" /> Add specification
      </button>
    </div>
  );
}
