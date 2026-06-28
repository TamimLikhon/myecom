'use client';

import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { FaBox, FaArrowLeft, FaTimes, FaSpinner } from 'react-icons/fa';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import TipTap from '@/components/TipTap';
import SpecificationsEditor from '@/components/SpecificationsEditor';
import VariantEditor, { type VariantEntry } from '@/components/VariantEditor';
import { useToast } from '@/components/admin/ToastProvider';

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
  categoryId: string;
}

interface RawProduct {
  _id: string;
  name?: string;
  brand?: string;
  description?: string;
  basePrice?: number;
  salePrice?: number;
  quantity?: number;
  category?: string | { _id: string };
  subcategory?: string | { _id: string };
  imageUrl?: string;
  hasVariants?: boolean;
  specifications?: { key: string; value: string }[];
  variants?: Array<{
    _id?: string;
    name?: string;
    attributes?: { key: string; value: string }[];
    price?: number;
    salePrice?: number;
    quantity?: number;
    imageUrl?: string | string[];
  }>;
}

function variantToEntry(v: RawProduct['variants'] extends Array<infer T> ? T : never): VariantEntry {
  const variant = v as {
    _id?: string;
    name?: string;
    attributes?: { key: string; value: string }[];
    price?: number;
    salePrice?: number;
    quantity?: number;
    imageUrl?: string | string[];
  };
  const preview = typeof variant.imageUrl === 'string'
    ? variant.imageUrl
    : Array.isArray(variant.imageUrl)
      ? variant.imageUrl[0] || ''
      : '';
  return {
    id: variant._id || crypto.randomUUID(),
    name: variant.name || '',
    attributes: Array.isArray(variant.attributes) ? variant.attributes : [],
    price: variant.price || 0,
    salePrice: variant.salePrice,
    quantity: variant.quantity || 0,
    imageFile: null,
    imagePreview: preview,
  };
}

async function uploadFile(file: File, folder: string, token?: string): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('folder', folder);
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
    method: 'POST',
    body: fd,
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!data.success || !data.data) throw new Error(data.message || 'Upload failed');
  return (data.data as { url: string }).url;
}

const inputClasses =
  'w-full rounded-xl bg-white border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none';

const selectClasses =
  'w-full appearance-none rounded-xl bg-white border border-gray-200 pl-4 pr-10 py-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none cursor-pointer';

export default function EditInventoryPage() {
  const { status, data: session } = useSession();
  const token = session?.user?.expressToken;
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const { show } = useToast();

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
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [hasVariants, setHasVariants] = useState(false);
  const [specifications, setSpecifications] = useState<{ key: string; value: string }[]>([]);
  const [editVariants, setEditVariants] = useState<VariantEntry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/inventory/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        const prodData = await prodRes.json();
        const catData = await catRes.json();

        if (!prodData.success || !prodData.data) {
          setLoadError(prodData.message || 'Product not found');
          setLoading(false);
          return;
        }

        const product = prodData.data;
        if (catData.success && catData.data) setCategories(catData.data);

        setProductName(product.name || '');
        setBrand(product.brand || '');
        setDescription(product.description || '');
        setBasePrice(product.basePrice || 0);
        setSalePrice(product.salePrice);
        setQuantity(product.quantity || 0);
        const catId = typeof product.category === 'string' ? product.category : product.category?._id ?? '';
        const subId = typeof product.subcategory === 'string' ? product.subcategory : product.subcategory?._id ?? '';
        setCategory(catId);
        setSubcategory(subId);
        setHasVariants(product.hasVariants || false);
        setSpecifications(Array.isArray(product.specifications) ? product.specifications : []);

        const imgUrl = typeof product.imageUrl === 'string' ? product.imageUrl : '';
        setImageUrl(imgUrl);
        setImagePreview(imgUrl || null);

        const variantsArray = Array.isArray(product.variants) ? product.variants : [];
        setEditVariants(variantsArray.map((v: any) => variantToEntry(v as RawProduct['variants'] extends Array<infer T> ? T : never)));

        if (catId) {
          const subRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/by-category/${catId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const subData = await subRes.json();
          if (subData.success && subData.data) setSubcategories(subData.data);
        }
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    if (status === 'authenticated') {
      void load();
    }
  }, [id, status, token]);

  const handleCategoryChange = async (catId: string) => {
    setCategory(catId);
    setSubcategory('');
    if (catId) {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/by-category/${catId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && data.data) setSubcategories(data.data);
      else setSubcategories([]);
    } else {
      setSubcategories([]);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      let finalImageUrl = imageUrl;
      if (!hasVariants && imageFile) {
        finalImageUrl = await uploadFile(imageFile, 'inventory', token);
      }

      const variants = await Promise.all(
        editVariants.map(async (v) => {
          let imageUrl: string | undefined = v.imagePreview || undefined;
          if (v.imageFile) {
            imageUrl = await uploadFile(v.imageFile, 'inventory', token);
          }
          return {
            name: v.name,
            attributes: v.attributes,
            price: v.price,
            salePrice: v.salePrice,
            quantity: v.quantity,
            imageUrl,
          };
        })
      );

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/inventory/update/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: productName,
          brand,
          description,
          basePrice: hasVariants ? undefined : basePrice,
          salePrice: hasVariants ? undefined : salePrice,
          quantity: hasVariants ? 0 : quantity,
          category,
          subcategory: subcategory || undefined,
          imageUrl: hasVariants ? undefined : finalImageUrl,
          hasVariants: hasVariants && variants.length > 0,
          specifications,
          variants: hasVariants ? variants : [],
        }),
      });

      const data = await res.json();
      if (data.success) {
        show({ type: 'success', message: 'Product updated!' });
        router.push('/admin-controls/inventory');
      } else {
        show({ type: 'error', message: data.message || 'Update failed' });
      }
    } catch (e) {
      show({ type: 'error', message: e instanceof Error ? e.message : 'Update failed' });
    } finally {
      setSaving(false);
    }
  };

  if (status === 'loading' || loading) {
    return <Loader label='Loading product…' />;
  }
  if (session?.user?.role !== 'admin') return <MsgShower msg='You are not admin!' />;
  if (loadError && !productName) return <MsgShower msg={loadError} />;

  return (
    <div className='space-y-8'>
      <div className='flex items-center justify-between pb-6 border-b border-gray-100'>
        <div className='flex items-center gap-3'>
          <button
            type='button'
            className='w-9 h-9 flex items-center justify-center rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors'
            onClick={() => router.back()}
            aria-label='Back'
          >
            <FaArrowLeft className='w-4 h-4 text-gray-600' />
          </button>
          <div className='flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50'>
            <FaBox className='w-5 h-5 text-blue-600' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 leading-tight'>Edit Product</h1>
            <p className='text-sm text-gray-500'>{productName}</p>
          </div>
        </div>
        <div className='flex gap-2'>
          <button
            type='button'
            onClick={() => router.back()}
            disabled={saving}
            className='flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors'
          >
            <FaTimes className='w-3.5 h-3.5' /> Cancel
          </button>
          <button
            type='button'
            onClick={handleSave}
            disabled={saving}
            className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm'
          >
            {saving && <FaSpinner className='w-3.5 h-3.5 animate-spin' />}
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className='bg-white border border-gray-200 rounded-2xl shadow-sm'>
        <div className='p-6 space-y-5'>
          <div className={`grid grid-cols-1 ${hasVariants ? '' : 'lg:grid-cols-2'} gap-5`}>
            <label className={`flex flex-col gap-1.5 ${hasVariants ? 'lg:col-span-2' : ''}`}>
              <span className='text-sm font-semibold text-gray-700'>Product Name</span>
              <input
                className={inputClasses}
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder='Product name'
              />
            </label>
            {!hasVariants && (
              <label className='flex flex-col gap-1.5'>
                <span className='text-sm font-semibold text-gray-700'>Image</span>
                <input
                  type='file'
                  accept='image/png, image/jpeg, image/webp'
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setImageFile(file);
                    if (file) setImagePreview(URL.createObjectURL(file));
                  }}
                  className='block w-full text-sm text-gray-700 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100 cursor-pointer'
                />
                {imagePreview && (
                  <div className='relative w-24 h-24 rounded-lg overflow-hidden ring-1 ring-gray-200 bg-gray-50'>
                    <Image src={imagePreview} alt='preview' fill className='object-cover' sizes='96px' />
                  </div>
                )}
              </label>
            )}
          </div>

          <label className='flex flex-col gap-1.5'>
            <span className='text-sm font-semibold text-gray-700'>Brand</span>
            <input className={inputClasses} value={brand} onChange={(e) => setBrand(e.target.value)} placeholder='e.g. Apple, Samsung' />
          </label>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
            <label className='flex flex-col gap-1.5'>
              <span className='text-sm font-semibold text-gray-700'>Category</span>
              <select className={selectClasses} value={category} onChange={(e) => void handleCategoryChange(e.target.value)}>
                <option value=''>Select category</option>
                {categories.map((cat) => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
              </select>
            </label>
            <label className='flex flex-col gap-1.5'>
              <span className='text-sm font-semibold text-gray-700'>Subcategory</span>
              <select
                className={selectClasses + ' disabled:opacity-50 disabled:cursor-not-allowed'}
                value={subcategory}
                disabled={subcategories.length === 0}
                onChange={(e) => setSubcategory(e.target.value)}
              >
                <option value=''>None</option>
                {subcategories.map((sub) => <option key={sub._id} value={sub._id}>{sub.name}</option>)}
              </select>
            </label>
          </div>

          {!hasVariants && (
            <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
              <label className='flex flex-col gap-1.5'>
                <span className='text-sm font-semibold text-gray-700'>Base Price</span>
                <div className='relative'>
                  <span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm'>$</span>
                  <input type='number' step='0.01' min='0' className={`${inputClasses} pl-8`} value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} />
                </div>
              </label>
              <label className='flex flex-col gap-1.5'>
                <span className='text-sm font-semibold text-gray-700'>Sale Price</span>
                <div className='relative'>
                  <span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm'>$</span>
                  <input type='number' step='0.01' min='0' className={`${inputClasses} pl-8`} value={salePrice ?? ''} onChange={(e) => setSalePrice(e.target.value ? Number(e.target.value) : undefined)} />
                </div>
              </label>
              <label className='flex flex-col gap-1.5'>
                <span className='text-sm font-semibold text-gray-700'>Quantity</span>
                <input type='number' min='0' className={inputClasses} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} />
              </label>
            </div>
          )}

          <label className='flex items-center gap-3 cursor-pointer'>
            <input
              type='checkbox'
              className='w-4 h-4 accent-blue-600 rounded'
              checked={hasVariants}
              onChange={(e) => {
                setHasVariants(e.target.checked);
                if (!e.target.checked) setEditVariants([]);
              }}
            />
            <span className='text-sm text-gray-700'>
              Has variants <span className='text-gray-400'>(dynamic attributes — each variant has multiple images)</span>
            </span>
          </label>

          {hasVariants && <VariantEditor variants={editVariants} onChange={setEditVariants} />}

          <div>
            <span className='text-sm font-semibold text-gray-700 block mb-3'>Specifications</span>
            <SpecificationsEditor specs={specifications} onChange={setSpecifications} />
          </div>

          <div>
            <span className='text-sm font-semibold text-gray-700 block mb-2'>Description</span>
            <TipTap content={description} onChange={setDescription} description='' />
          </div>
        </div>
      </div>
    </div>
  );
}
