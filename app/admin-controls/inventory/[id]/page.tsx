'use client';

import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { FaBox, FaArrowLeft } from 'react-icons/fa';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import TipTap from '@/components/TipTap';
import SpecificationsEditor from '@/components/SpecificationsEditor';
import VariantEditor from '@/components/VariantEditor';
import type { VariantEntry } from '@/components/VariantEditor';
import { apiFetch } from '@/lib/api';

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
  categoryId: string;
}

function variantToEntry(v: any): VariantEntry {
  return {
    id: v._id || crypto.randomUUID(),
    name: v.name || '',
    attributes: Array.isArray(v.attributes) ? v.attributes : [],
    price: v.price || 0,
    salePrice: v.salePrice,
    quantity: v.quantity || 0,
    imageFiles: [],
    imagePreviews: Array.isArray(v.imageUrl) ? v.imageUrl : (v.imageUrl ? [v.imageUrl] : []),
  };
}

async function uploadFile(file: File, folder: string, token?: string): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('folder', folder);
  const res = await apiFetch<{ url: string }>('/api/upload', { method: 'POST', body: fd, token });
  if (!res.success) throw new Error(res.message || 'Upload failed');
  return (res as any).url as string;
}

export default function EditInventoryPage() {
  const { status, data: session } = useSession();
  const token = (session?.user as any)?.expressToken;
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [basePrice, setBasePrice] = useState(0);
  const [salePrice, setSalePrice] = useState<number | undefined>(undefined);
  const [quantity, setQuantity] = useState(0);
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  // For non-variant product: single image string
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [hasVariants, setHasVariants] = useState(false);
  const [specifications, setSpecifications] = useState<{ key: string; value: string }[]>([]);
  const [editVariants, setEditVariants] = useState<VariantEntry[]>([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          apiFetch<any>(`/api/inventory/${id}`, { token }),
          apiFetch<Category[]>('/api/categories/all-categories', { token }),
        ]);
        const product = prodRes.data;
        const cats = catRes.data;
        if (!product || !cats) {
          setIsError(true);
          setMessage('Product not found');
          setLoading(false);
          return;
        }
        setCategories(cats);
        setProductName(product.name || '');
        setBrand(product.brand || '');
        setDescription(product.description || '');
        setBasePrice(product.basePrice || 0);
        setSalePrice(product.salePrice);
        setQuantity(product.quantity || 0);
        setCategory(product.category?._id || product.category || '');
        setSubcategory(product.subcategory?._id || product.subcategory || '');
        setHasVariants(product.hasVariants || false);
        setSpecifications(
          Array.isArray(product.specifications) ? product.specifications : []
        );

        // imageUrl is a string for non-variant products
        const imgUrl = typeof product.imageUrl === 'string' ? product.imageUrl : '';
        setImageUrl(imgUrl);
        setImagePreview(imgUrl || null);

        const variantsArray = Array.isArray(product.variants) ? product.variants : [];
        setEditVariants(variantsArray.map(variantToEntry));

        const catId = product.category?._id || product.category;
        if (catId) {
          const subRes = await apiFetch<Subcategory[]>(`/api/subcategories/by-category/${catId}`, { token });
          if (subRes.success && subRes.data) setSubcategories(subRes.data);
        }
      } catch (e: any) {
        setIsError(true);
        setMessage(e.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    if (status === 'authenticated') {
      load();
    }
  }, [id, status, token]);

  const handleCategoryChange = async (catId: string) => {
    setCategory(catId);
    setSubcategory('');
    if (catId) {
      const res = await apiFetch<Subcategory[]>(`/api/subcategories/by-category/${catId}`, { token });
      if (res.success && res.data) setSubcategories(res.data);
      else setSubcategories([]);
    } else {
      setSubcategories([]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    setIsError(false);

    try {
      // Single image upload for non-variant product
      let finalImageUrl = imageUrl;
      if (!hasVariants && imageFile) {
        finalImageUrl = await uploadFile(imageFile, 'inventory', token);
      }

      // Variant images: each variant gets an array of URLs
      const variantPromises = editVariants.map(async (v) => {
        const uploadedUrls: string[] = await Promise.all(
          (v.imageFiles || []).map((f) => uploadFile(f, 'inventory', token))
        );
        const allImages = [...(v.imagePreviews || []), ...uploadedUrls];
        return {
          name: v.name,
          attributes: v.attributes,
          price: v.price,
          salePrice: v.salePrice,
          quantity: v.quantity,
          imageUrl: allImages, // array for variants
        };
      });
      const variants = await Promise.all(variantPromises);

      const res = await apiFetch(`/api/inventory/update/${id}`, {
        method: 'PUT',
        token,
        body: JSON.stringify({
          name: productName,
          brand,
          description,
          basePrice: hasVariants ? undefined : basePrice,
          salePrice: hasVariants ? undefined : salePrice,
          quantity: hasVariants ? 0 : quantity,
          category,
          subcategory: subcategory || undefined,
          imageUrl: hasVariants ? undefined : finalImageUrl, // string only for non-variant
          hasVariants: hasVariants && variants.length > 0,
          specifications,
          variants: hasVariants ? variants : [],
        }),
      });

      if (res.success) {
        setMessage('Product updated successfully!');
        setIsError(false);
      } else {
        setMessage(res.message || 'Failed to update');
        setIsError(true);
      }
    } catch (e: any) {
      setMessage(e.message || 'Failed to update');
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) return <Loader />;
  if (session?.user?.role !== 'admin') return <MsgShower msg="You are not admin!" />;
  if (isError && !productName) return <MsgShower msg={message} />;

  const inputClasses = 'w-full rounded-xl bg-base-300/50 border border-base-content/10 px-4 py-3 text-sm placeholder:text-base-content/40 focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 outline-none';
  const selectClasses = 'select rounded-xl bg-base-300/50 border border-base-content/10 text-sm focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 w-full';

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button className="btn btn-sm btn-ghost rounded-lg" onClick={() => router.back()}>
            <FaArrowLeft className="w-4 h-4" />
          </button>
          <div className="p-2 rounded-xl bg-primary/10">
            <FaBox className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-xl text-white">Edit Product</h2>
            <p className="text-sm text-base-content/60">{productName}</p>
          </div>
        </div>
        <button className="btn btn-primary rounded-xl gap-2 px-6 h-10 min-h-0 font-medium text-sm" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {message && (
        <div className={`alert ${isError ? 'alert-error' : 'alert-success'} rounded-xl`}>
          <span className="text-sm">{message}</span>
        </div>
      )}

      <div className="card bg-base-100 border border-base-content/10 shadow-xl rounded-2xl">
        <div className="card-body p-6 space-y-5">
          <div className={`grid grid-cols-1 ${hasVariants ? '' : 'lg:grid-cols-2'} gap-5`}>
            <label className={`form-control gap-2 ${hasVariants ? 'lg:col-span-2' : ''}`}>
              <span className="text-sm font-medium text-base-content/80">Product Name</span>
              <input className={inputClasses} value={productName} onChange={(e) => setProductName(e.target.value)} />
            </label>
            {!hasVariants && (
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">Image</span>
                <div>
                  <input type="file" accept="image/png, image/jpeg" onChange={(e) => { const file = e.target.files?.[0] || null; setImageFile(file); if (file) setImagePreview(URL.createObjectURL(file)); }} className="file-input file-input-bordered file-input-sm w-full rounded-lg bg-base-300/50" />
                </div>
                {imagePreview && (
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden ring-1 ring-base-content/10">
                    <Image src={imagePreview} alt="preview" fill className="object-cover" />
                  </div>
                )}
              </label>
            )}
          </div>

          {/* Brand */}
          <label className="form-control gap-2">
            <span className="text-sm font-medium text-base-content/80">Brand</span>
            <input className={inputClasses} value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="e.g. Apple, Samsung" />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Category</span>
              <select className={selectClasses} value={category} onChange={(e) => handleCategoryChange(e.target.value)}>
                <option value="">Select category</option>
                {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Subcategory</span>
              <select className={selectClasses} value={subcategory} disabled={subcategories.length === 0} onChange={(e) => setSubcategory(e.target.value)}>
                <option value="">None</option>
                {subcategories.map((sub) => <option key={sub._id} value={sub._id}>{sub.name}</option>)}
              </select>
            </label>
          </div>

          {!hasVariants && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">Base Price</span>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 text-sm">$</span>
                  <input type="number" step="0.01" min="0" className={`${inputClasses} pl-8`} value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} />
                </div>
              </label>
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">Sale Price</span>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 text-sm">$</span>
                  <input type="number" step="0.01" min="0" className={`${inputClasses} pl-8`} value={salePrice || ''} onChange={(e) => setSalePrice(e.target.value ? Number(e.target.value) : undefined)} />
                </div>
              </label>
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">Quantity</span>
                <input type="number" min="0" className={inputClasses} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
              </label>
            </div>
          )}

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={hasVariants} onChange={(e) => { setHasVariants(e.target.checked); if (!e.target.checked) setEditVariants([]); }} />
            <span className="text-sm text-base-content/70">Has variants <span className="text-base-content/40">(dynamic attributes — each variant has multiple images)</span></span>
          </label>

          {hasVariants && <VariantEditor variants={editVariants} onChange={setEditVariants} />}

          <div>
            <span className="text-sm font-medium text-base-content/80 block mb-3">Specifications</span>
            <SpecificationsEditor specs={specifications} onChange={setSpecifications} />
          </div>

          <div>
            <span className="text-sm font-medium text-base-content/80 block mb-2">Description</span>
            <TipTap content={description} onChange={setDescription} description="" />
          </div>
        </div>
      </div>
    </div>
  );
}
