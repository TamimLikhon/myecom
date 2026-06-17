'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { FaPlus, FaTimes, FaImage } from 'react-icons/fa';

interface ColorSection {
  id: string;
  color: string;
  existingUrls: string[];
  newFiles: File[];
}

interface Props {
  sections: ColorSection[];
  onChange: (sections: ColorSection[]) => void;
}

function generateId() {
  return crypto.randomUUID?.() || Math.random().toString(36).slice(2);
}

export default function ColorImagesEditor({ sections, onChange }: Props) {
  const [previewMap, setPreviewMap] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const next: Record<string, string[]> = {};
    for (const s of sections) {
      next[s.id] = s.newFiles.map((f) => URL.createObjectURL(f));
    }
    setPreviewMap(next);
    return () => {
      Object.values(next).forEach((urls) =>
        urls.forEach((u) => URL.revokeObjectURL(u)),
      );
    };
  }, [sections]);

  const addColor = () => {
    onChange([...sections, { id: generateId(), color: '', existingUrls: [], newFiles: [] }]);
  };

  const removeColor = (id: string) => {
    onChange(sections.filter((s) => s.id !== id));
  };

  const updateColor = (id: string, color: string) => {
    onChange(sections.map((s) => (s.id === id ? { ...s, color } : s)));
  };

  const handleFilesAdded = (id: string, fileList: FileList) => {
    const newFiles = Array.from(fileList).filter((f) =>
      f.type.startsWith('image/'),
    );
    onChange(
      sections.map((s) =>
        s.id === id ? { ...s, newFiles: [...s.newFiles, ...newFiles] } : s,
      ),
    );
  };

  const removeNewFile = (id: string, idx: number) => {
    onChange(
      sections.map((s) => {
        if (s.id !== id) return s;
        return { ...s, newFiles: s.newFiles.filter((_, i) => i !== idx) };
      }),
    );
  };

  const removeExistingUrl = (id: string, idx: number) => {
    onChange(
      sections.map((s) => {
        if (s.id !== id) return s;
        return { ...s, existingUrls: s.existingUrls.filter((_, i) => i !== idx) };
      }),
    );
  };

  return (
    <div className="space-y-4">
      {sections.length === 0 && (
        <p className="text-sm text-base-content/40 py-2">
          No color images added yet.
        </p>
      )}

      {sections.map((section) => {
        const previews = previewMap[section.id] || [];
        const hasImages = section.existingUrls.length > 0 || section.newFiles.length > 0;

        return (
          <div
            key={section.id}
            className="rounded-xl border border-base-content/10 bg-base-200/30 p-4 space-y-3"
          >
            <div className="flex items-center gap-3">
              <input
                className="input input-sm input-bordered rounded-lg w-48 bg-base-200"
                placeholder="Color name (e.g. Red)"
                value={section.color}
                onChange={(e) => updateColor(section.id, e.target.value)}
              />
              <div className="flex-1" />
              <button
                type="button"
                className="btn btn-sm btn-ghost rounded-lg text-error"
                onClick={() => removeColor(section.id)}
              >
                <FaTimes className="w-3 h-3" />
              </button>
            </div>

            {hasImages ? (
              <div className="flex flex-wrap gap-2">
                {section.existingUrls.map((url, idx) => (
                  <div
                    key={`exist-${idx}`}
                    className="relative group w-20 h-20 rounded-lg overflow-hidden ring-1 ring-base-content/10"
                  >
                    <Image src={url} alt={`${section.color || 'product'} ${idx + 1}`} fill className="object-cover" sizes="80px" />
                    <button
                      type="button"
                      className="btn btn-xs btn-error rounded-full p-1 absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeExistingUrl(section.id, idx)}
                    >
                      <FaTimes className="w-2 h-2" />
                    </button>
                  </div>
                ))}
                {section.newFiles.map((_, idx) => (
                  <div
                    key={`new-${idx}`}
                    className="relative group w-20 h-20 rounded-lg overflow-hidden ring-1 ring-success/30"
                  >
                    <img src={previews[idx]} alt={`${section.color || 'new'} ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      className="btn btn-xs btn-error rounded-full p-1 absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeNewFile(section.id, idx)}
                    >
                      <FaTimes className="w-2 h-2" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-sm text-base-content/40">
                <FaImage className="w-3.5 h-3.5" />
                No images for this color yet
              </div>
            )}

            <label className="btn btn-sm btn-ghost rounded-lg gap-1.5">
              <FaPlus className="w-3 h-3" /> Add Image
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) handleFilesAdded(section.id, e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        );
      })}

      <button
        type="button"
        className="btn btn-sm btn-ghost rounded-lg gap-1.5"
        onClick={addColor}
      >
        <FaPlus className="w-3 h-3" /> Add Color
      </button>
    </div>
  );
}
