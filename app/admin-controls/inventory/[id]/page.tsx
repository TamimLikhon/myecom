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

function variantToEntry(v: any, index: number): VariantEntry {
  return {
    id: v._id || crypto.randomUUID(),
    name: v.name || '',
    color: v.color || '',
    storage: v.storage || '',
    price: v.price || 0,
    quantity: v.quantity || 0,
    imageFile: null,
    imagePreview: v.imageUrl || null,
    message: v.message || '',
  };
}

async function uploadFile(file: File, folder: string): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('folder', folder);
  const res = await apiFetch<{ url: string }>('/api/upload', { method: 'POST', body: fd });
  if (!res.success) throw new Error(res.message || 'Upload failed');
  return (res as any).url as string;
}

export default function EditInventoryPage() {
  const { status, data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState(0);
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [variantstatus, setVariantstatus] = useState(false);
  const [specifications, setSpecifications] = useState<{ name: string; value: string }[]>([]);
  const [editVariants, setEditVariants] = useState<VariantEntry[]>([]);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          apiFetch<any>(`/api/inventory/${id}`),
          apiFetch<Category[]>('/api/categories/all-categories'),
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
        setProductName(product.productName);
        setDescription(product.description || '');
        setPrice(product.price || 0);
        setQuantity(product.quantity || 0);
        setCategory(product.category?._id || product.category || '');
        setSubcategory(product.subcategory?._id || product.subcategory || '');
        setImageUrl(product.imageUrl || '');
        setImagePreview(product.imageUrl || null);
        setVariantstatus(product.variantstatus || false);
        setSpecifications(product.specifications || []);

        const variantsArray = Array.isArray(product.variants) ? product.variants : [];
        setEditVariants(variantsArray.map(variantToEntry));

        const catId = product.category?._id || product.category;
        if (catId) {
          const subRes = await apiFetch<Subcategory[]>(`/api/subcategories/by-category/${catId}`);
          if (subRes.success && subRes.data) setSubcategories(subRes.data);
        }
      } catch (e: any) {
        setIsError(true);
        setMessage(e.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleCategoryChange = async (catId: string) => {
    setCategory(catId);
    setSubcategory('');
    if (catId) {
      const res = await apiFetch<Subcategory[]>(`/api/subcategories/by-category/${catId}`);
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
      let parentImageUrl = imageUrl;
      if (imageFile) {
        parentImageUrl = await uploadFile(imageFile, 'inventory');
      }

      const variantPromises = editVariants.map(async (v) => {
        let variantImageUrl = v.imagePreview || '';
        if (v.imageFile) {
          variantImageUrl = await uploadFile(v.imageFile, 'inventory');
        }
        return {
          name: v.name,
          color: v.color,
          storage: v.storage,
          price: v.price,
          quantity: v.quantity,
          imageUrl: variantImageUrl,
          message: v.message,
        };
      });
      const variants = await Promise.all(variantPromises);
      const hasVariants = variantstatus && variants.length > 0;

      const res = await apiFetch(`/api/inventory/update/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          productName,
          description,
          price: hasVariants ? 0 : Number(price),
          quantity: hasVariants ? 0 : Number(quantity),
          category,
          subcategory: subcategory || '',
          imageUrl: parentImageUrl,
          variantstatus,
          specifications,
          variants,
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
  const hasVariants = variantstatus && editVariants.length > 0;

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
          <div className={`grid grid-cols-1 ${variantstatus ? '' : 'lg:grid-cols-2'} gap-5`}>
            <label className={`form-control gap-2 ${variantstatus ? 'lg:col-span-2' : ''}`}>
              <span className="text-sm font-medium text-base-content/80">Product Name</span>
              <input className={inputClasses} value={productName} onChange={(e) => setProductName(e.target.value)} />
            </label>
            {!variantstatus && (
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Category</span>
              <select className={selectClasses} value={category} onChange={(e) => handleCategoryChange(e.target.value)}>
                <option value="">Select category</option>
                {categories.map((cat) => (<option key={cat._id} value={cat._id}>{cat.name}</option>))}
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Subcategory</span>
              <select className={selectClasses} value={subcategory} disabled={subcategories.length === 0} onChange={(e) => setSubcategory(e.target.value)}>
                <option value="">None</option>
                {subcategories.map((sub) => (<option key={sub._id} value={sub._id}>{sub.name}</option>))}
              </select>
            </label>
          </div>

          {!hasVariants && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">Price</span>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 text-sm">$</span>
                  <input type="number" step="0.01" min="0" className={`${inputClasses} pl-8`} value={price} onChange={(e) => setPrice(Number(e.target.value))} />
                </div>
              </label>
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">Quantity</span>
                <input type="number" min="0" className={inputClasses} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
              </label>
            </div>
          )}

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={variantstatus} onChange={(e) => { setVariantstatus(e.target.checked); if (!e.target.checked) setEditVariants([]); }} />
            <span className="text-sm text-base-content/70">Has variants <span className="text-base-content/40">(colors, storage, different prices)</span></span>
          </label>

          {variantstatus && <VariantEditor variants={editVariants} onChange={setEditVariants} />}

          <div>
            <span className="text-sm font-medium text-base-content/80 block mb-3">Specifications</span>
            <SpecificationsEditor specs={specifications} onChange={setSpecifications} />
          </div>

          <div>
            <span className="text-sm font-medium text-base-content/80 block mb-2">Description</span>
            <TipTap content={description} onChange={setDescription} description="Full product description" />
          </div>

          {!variantstatus && imagePreview && (
            <div className="relative w-40 h-40 rounded-xl overflow-hidden ring-1 ring-base-content/10">
              <Image src={imagePreview} alt={productName} fill className="object-cover" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
