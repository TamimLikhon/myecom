'use client';

import { useEffect, useRef, useState } from 'react';
import { FaPlus, FaTimes, FaImage, FaTrash } from 'react-icons/fa';

interface ColorEntry {
  id: string;
  color: string;
  existingUrls: string[];
  newFiles: File[];
}

interface Props {
  regions: string[];
  setRegions: (v: string[]) => void;
  storages: string[];
  setStorages: (v: string[]) => void;
  colors: ColorEntry[];
  setColors: (v: ColorEntry[]) => void;
}

function genId() {
  return crypto.randomUUID?.() || Math.random().toString(36).slice(2);
}

export default function MobilePhoneVariantEditor({
  regions,
  setRegions,
  storages,
  setStorages,
  colors,
  setColors,
}: Props) {
  const [regionInput, setRegionInput] = useState('');
  const [storageInput, setStorageInput] = useState('');

  const [previewMap, setPreviewMap] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const next: Record<string, string[]> = {};
    for (const c of colors) {
      next[c.id] = c.newFiles.map((f) => URL.createObjectURL(f));
    }
    setPreviewMap(next);
    return () => {
      Object.values(next).forEach((urls) =>
        urls.forEach((u) => URL.revokeObjectURL(u)),
      );
    };
  }, [colors]);

  const addRegion = () => {
    const v = regionInput.trim();
    if (v && !regions.includes(v)) {
      setRegions([...regions, v]);
      setRegionInput('');
    }
  };

  const removeRegion = (r: string) => setRegions(regions.filter((x) => x !== r));

  const addStorage = () => {
    const v = storageInput.trim();
    if (v && !storages.includes(v)) {
      setStorages([...storages, v]);
      setStorageInput('');
    }
  };

  const removeStorage = (s: string) => setStorages(storages.filter((x) => x !== s));

  const addColor = () => {
    setColors([...colors, { id: genId(), color: '', existingUrls: [], newFiles: [] }]);
  };

  const removeColor = (id: string) => setColors(colors.filter((c) => c.id !== id));

  const updateColorName = (id: string, name: string) =>
    setColors(colors.map((c) => (c.id === id ? { ...c, color: name } : c)));

  const handleColorFiles = (id: string, fileList: FileList) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    setColors(
      colors.map((c) =>
        c.id === id ? { ...c, newFiles: [...c.newFiles, ...files] } : c,
      ),
    );
  };

  const removeColorFile = (id: string, idx: number) =>
    setColors(
      colors.map((c) => {
        if (c.id !== id) return c;
        const next = c.newFiles.filter((_, i) => i !== idx);
        return { ...c, newFiles: next };
      }),
    );

  const removeExistingUrl = (id: string, idx: number) =>
    setColors(
      colors.map((c) => {
        if (c.id !== id) return c;
        const next = c.existingUrls.filter((_, i) => i !== idx);
        return { ...c, existingUrls: next };
      }),
    );

  const inputCls =
    'input input-sm input-bordered rounded-lg w-full bg-base-200 text-sm';

  return (
    <div className="card bg-base-200/30 border border-primary/20 rounded-xl p-5 space-y-5">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-primary">📱 Mobile Phone Variants</span>
        <span className="badge badge-primary badge-xs">auto-generates variants</span>
      </div>

      {/* Regions */}
      <div>
        <span className="text-sm font-medium text-base-content/80 block mb-2">Regions</span>
        <div className="flex flex-wrap gap-2 mb-2">
          {regions.map((r) => (
            <span key={r} className="badge badge-outline badge-sm gap-1 rounded-lg pr-1">
              {r}
              <button type="button" onClick={() => removeRegion(r)} className="hover:text-error">
                <FaTimes className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className={inputCls}
            placeholder="e.g. Global"
            value={regionInput}
            onChange={(e) => setRegionInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addRegion())}
          />
          <button type="button" className="btn btn-sm btn-ghost rounded-lg" onClick={addRegion}>
            <FaPlus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Storage */}
      <div>
        <span className="text-sm font-medium text-base-content/80 block mb-2">Storage Options</span>
        <div className="flex flex-wrap gap-2 mb-2">
          {storages.map((s) => (
            <span key={s} className="badge badge-outline badge-sm gap-1 rounded-lg pr-1">
              {s}
              <button type="button" onClick={() => removeStorage(s)} className="hover:text-error">
                <FaTimes className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            className={inputCls}
            placeholder="e.g. 12/256"
            value={storageInput}
            onChange={(e) => setStorageInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addStorage())}
          />
          <button type="button" className="btn btn-sm btn-ghost rounded-lg" onClick={addStorage}>
            <FaPlus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Colors */}
      <div>
        <span className="text-sm font-medium text-base-content/80 block mb-3">Colors</span>

        {colors.length === 0 && (
          <p className="text-sm text-base-content/40 py-2">No colors added yet.</p>
        )}

        <div className="space-y-3">
          {colors.map((section) => {
            const previews = previewMap[section.id] || [];
            return (
              <div
                key={section.id}
                className="rounded-xl border border-base-content/10 bg-base-100/50 p-3 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <input
                    className="input input-sm input-bordered rounded-lg w-48 bg-base-200"
                    placeholder="Color name (e.g. Red)"
                    value={section.color}
                    onChange={(e) => updateColorName(section.id, e.target.value)}
                  />
                  <div className="flex-1" />
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost rounded-lg text-error"
                    onClick={() => removeColor(section.id)}
                  >
                    <FaTrash className="w-3 h-3" />
                  </button>
                </div>

                {(section.existingUrls.length > 0 || section.newFiles.length > 0) && (
                  <div className="flex flex-wrap gap-2">
                    {section.existingUrls.map((url, idx) => (
                      <div
                        key={`exist-${idx}`}
                        className="relative group w-16 h-16 rounded-lg overflow-hidden ring-1 ring-base-content/10"
                      >
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          className="btn btn-xs btn-error rounded-full p-0.5 absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeExistingUrl(section.id, idx)}
                        >
                          <FaTimes className="w-2 h-2" />
                        </button>
                      </div>
                    ))}
                    {section.newFiles.map((file, idx) => (
                      <div
                        key={`new-${idx}`}
                        className="relative group w-16 h-16 rounded-lg overflow-hidden ring-1 ring-success/30"
                      >
                        <img src={previews[idx]} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          className="btn btn-xs btn-error rounded-full p-0.5 absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => removeColorFile(section.id, idx)}
                        >
                          <FaTimes className="w-2 h-2" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <label className="btn btn-xs btn-ghost rounded-lg gap-1">
                  <FaImage className="w-3 h-3" /> Add Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) handleColorFiles(section.id, e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="btn btn-sm btn-ghost rounded-lg gap-1.5 mt-3"
          onClick={addColor}
        >
          <FaPlus className="w-3 h-3" /> Add Color
        </button>
      </div>
    </div>
  );
}
