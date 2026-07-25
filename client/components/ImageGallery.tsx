'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';

interface ImageGalleryProps {
  images: string[];
  alt: string;
}

export default function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const activeImageRef = useRef<string | undefined>(undefined);

  // Reset to first image when the image list changes — side effect is allowed in an effect
  useEffect(() => {
    const firstImage = images[0];
    if (firstImage && activeImageRef.current !== firstImage) {
      activeImageRef.current = firstImage;
      setActiveIdx(0);
    }
  }, [images]);

  const safeImages = images.length > 0 ? images : [];
  const activeImage = safeImages[activeIdx] ?? safeImages[0] ?? null;

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, closeLightbox]);

  if (!activeImage) {
    return (
      <div className="aspect-square w-full rounded-lg bg-base-200 flex items-center justify-center text-base-content/40">
        No image
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="block w-full relative aspect-square overflow-hidden rounded-lg bg-base-200 group cursor-zoom-in touch-manipulation"
        aria-label="Open image lightbox"
      >
        {safeImages.map((src, i) => (
          <Image
            key={`${src}-${i}`}
            src={src}
            alt={`${alt} ${i + 1}`}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority={i === 0}
            className={`object-contain transition-opacity duration-300 ${
              i === activeIdx ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
      </button>

      {safeImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x">
          {safeImages.map((src, i) => (
            <button
              key={`${src}-thumb-${i}`}
              type="button"
              onClick={() => setActiveIdx(i)}
              className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 snap-start transition-all ${
                i === activeIdx
                  ? 'border-primary'
                  : 'border-base-content/10 hover:border-primary/50'
              }`}
              aria-label={`View image ${i + 1}`}
            >
              <Image src={src} alt={`${alt} thumb ${i + 1}`} fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative w-full h-full max-w-5xl max-h-[90vh]">
            <Image
              src={activeImage}
              alt={alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
