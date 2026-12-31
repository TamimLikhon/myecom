import type { VariantEntry } from '@/components/VariantEditor';

export interface Category    { _id: string; name: string }
export interface Subcategory { _id: string; name: string; categoryId: string }

export interface FormState {
  name: string;
  brand: string;
  description: string;
  basePrice: number;
  salePrice: number | undefined;
  quantity: number;
  category: string;
  subcategory: string;
  imageUrl: string;
  imageFile: File | null;
  imagePreview: string | null;
  hasVariants: boolean;
  specifications: { key: string; value: string }[];
  variants: VariantEntry[];
}

export const EMPTY_FORM: FormState = {
  name: '', brand: '', description: '',
  basePrice: 0, salePrice: undefined, quantity: 0,
  category: '', subcategory: '',
  imageUrl: '', imageFile: null, imagePreview: null,
  hasVariants: false, specifications: [], variants: [],
};