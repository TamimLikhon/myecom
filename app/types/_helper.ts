import type { FormState } from './_types';
import type { VariantEntry } from '@/components/VariantEditor';

export async function uploadFile(file: File, folder: string, token?: string): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('folder', folder);
  const res  = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
    method: 'POST', body: fd, headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!data.success || !data.data) throw new Error(data.message || 'Upload failed');
  return (data.data as { url: string }).url;
}

export function toVariantEntry(v: any): VariantEntry {
  const preview = typeof v.imageUrl === 'string' ? v.imageUrl : (v.imageUrl?.[0] ?? '');
  return {
    id:           v._id || crypto.randomUUID(),
    name:         v.name       ?? '',
    attributes:   Array.isArray(v.attributes) ? v.attributes : [],
    price:        v.price      ?? 0,
    salePrice:    v.salePrice,
    quantity:     v.quantity   ?? 0,
    imageFile:    null,
    imagePreview: preview,
  };
}

export function initForm(p: any): FormState {
  const catId = typeof p.category    === 'string' ? p.category    : (p.category?._id    ?? '');
  const subId = typeof p.subcategory === 'string' ? p.subcategory : (p.subcategory?._id ?? '');
  const img   = typeof p.imageUrl    === 'string' ? p.imageUrl    : '';
  return {
  name: p.name ?? '',
  brand: p.brand ?? '',
  description: p.description ?? '',
  basePrice: p.basePrice ?? 0,
  salePrice: p.salePrice,
  quantity: p.quantity ?? 0,
  category: catId,
  subcategory: subId,
  imageUrl: img,
  imagePreview: img || null,
  hasVariants: p.hasVariants ?? false,
  specifications: Array.isArray(p.specifications) ? p.specifications : [],
  variants: Array.isArray(p.variants) ? p.variants.map(toVariantEntry) : [],
  name: '',
  brand: '',
  description: '',
  basePrice: 0,
  salePrice: undefined,
  quantity: 0,
  category: '',
  subcategory: '',
  imageUrl: '',
  imageFile: null,
  imagePreview: null,
  hasVariants: false,
  specifications: [],
  variants: []
};
}