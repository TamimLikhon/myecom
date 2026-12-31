'use client';

import { useState }              from 'react';
import { useSession }            from 'next-auth/react';
import { useRouter }             from 'next/navigation';
import Image                     from 'next/image';
import TipTap                    from '@/components/TipTap';
import SpecificationsEditor      from '@/components/SpecificationsEditor';
import VariantEditor             from '@/components/VariantEditor';
import { useToast }              from '@/components/ToastProvider';
import PageHeader                from '@/components/PageHeader';
import PriceInput                from '@/components/PriceInput';
import { type FormState, type Category, type Subcategory } from '@/app/types/_types';
import { uploadFile, initForm }  from '@/app/types/_helper';
import { inputCls, selectCls }   from '@/app/types/_styles';

interface EditFormProps {
  id: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  product: any;
  categories: Category[];
  initialSubcategories: Subcategory[];
}

export default function EditForm({ id, product, categories, initialSubcategories }: EditFormProps) {
  const { data: session }   = useSession();
  const token               = session?.user?.expressToken;
  const router              = useRouter();
  const { show }            = useToast();

  // Pre-populated from server — no loading state needed
  const [form,          setForm]          = useState<FormState>(() => initForm(product));
  const [subcategories, setSubcategories] = useState<Subcategory[]>(initialSubcategories);
  const [saving,        setSaving]        = useState(false);

  const patch = (partial: Partial<FormState>) => setForm(f => ({ ...f, ...partial }));

  // ── Category change: only client fetch left in this component ─────────────
  const handleCategoryChange = async (catId: string) => {
    patch({ category: catId, subcategory: '' });
    setSubcategories([]);
    if (!catId) return;
    const res  = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/by-category/${catId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const data = await res.json();
    if (data.success) setSubcategories(data.data);
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setSaving(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      let finalImageUrl = form.imageUrl;
      if (!form.hasVariants && form.imageFile) {
        finalImageUrl = await uploadFile(form.imageFile, 'inventory', token);
      }

      const variants = await Promise.all(
        form.variants.map(async (v) => ({
          name: v.name, attributes: v.attributes,
          price: v.price, salePrice: v.salePrice, quantity: v.quantity,
          imageUrl: v.imageFile
            ? await uploadFile(v.imageFile, 'inventory', token)
            : (v.imagePreview || undefined),
        }))
      );

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/inventory/update/${id}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify({
          name:           form.name,
          brand:          form.brand,
          description:    form.description,
          category:       form.category,
          subcategory:    form.subcategory || undefined,
          hasVariants:    form.hasVariants && variants.length > 0,
          specifications: form.specifications,
          variants:       form.hasVariants ? variants : [],
          ...(!form.hasVariants && {
            basePrice: form.basePrice,
            salePrice: form.salePrice,
            quantity:  form.quantity,
            imageUrl:  finalImageUrl,
          }),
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

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className='space-y-8'>
      <PageHeader
        productName={form.name}
        saving={saving}
        onBack={() => router.back()}
        onSave={handleSave}
      />

      <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-6 space-y-5'>

        {/* Name + Image */}
        <div className={`grid grid-cols-1 ${form.hasVariants ? '' : 'lg:grid-cols-2'} gap-5`}>
          <label className={`flex flex-col gap-1.5 ${form.hasVariants ? 'lg:col-span-2' : ''}`}>
            <span className='text-sm font-semibold text-gray-700'>Product Name</span>
            <input className={inputCls} value={form.name}
              onChange={(e) => patch({ name: e.target.value })} placeholder='Product name' />
          </label>

          {!form.hasVariants && (
            <label className='flex flex-col gap-1.5'>
              <span className='text-sm font-semibold text-gray-700'>Image</span>
              <input type='file' accept='image/png, image/jpeg, image/webp'
                className='block w-full text-sm text-gray-700 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100 cursor-pointer'
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  patch({ imageFile: file, imagePreview: file ? URL.createObjectURL(file) : form.imagePreview });
                }}
              />
              {form.imagePreview && (
                <div className='relative w-24 h-24 rounded-lg overflow-hidden ring-1 ring-gray-200 bg-gray-50'>
                  <Image src={form.imagePreview} alt='preview' fill className='object-cover' sizes='96px' />
                </div>
              )}
            </label>
          )}
        </div>

        {/* Brand */}
        <label className='flex flex-col gap-1.5'>
          <span className='text-sm font-semibold text-gray-700'>Brand</span>
          <input className={inputCls} value={form.brand}
            onChange={(e) => patch({ brand: e.target.value })} placeholder='e.g. Apple, Samsung' />
        </label>

        {/* Category / Subcategory */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
          <label className='flex flex-col gap-1.5'>
            <span className='text-sm font-semibold text-gray-700'>Category</span>
            <select className={selectCls} value={form.category}
              onChange={(e) => void handleCategoryChange(e.target.value)}>
              <option value=''>Select category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </label>
          <label className='flex flex-col gap-1.5'>
            <span className='text-sm font-semibold text-gray-700'>Subcategory</span>
            <select
              className={`${selectCls} disabled:opacity-50 disabled:cursor-not-allowed`}
              value={form.subcategory} disabled={!subcategories.length}
              onChange={(e) => patch({ subcategory: e.target.value })}>
              <option value=''>None</option>
              {subcategories.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </label>
        </div>

        {/* Price + Qty */}
        {!form.hasVariants && (
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
            <PriceInput label='Base Price' value={form.basePrice}
              onChange={(v) => patch({ basePrice: v ?? 0 })} />
            <PriceInput label='Sale Price' value={form.salePrice}
              onChange={(v) => patch({ salePrice: v })} />
            <label className='flex flex-col gap-1.5'>
              <span className='text-sm font-semibold text-gray-700'>Quantity</span>
              <input type='number' min='0' className={inputCls} value={form.quantity}
                onChange={(e) => patch({ quantity: Number(e.target.value) })} />
            </label>
          </div>
        )}

        {/* Variants toggle */}
        <label className='flex items-center gap-3 cursor-pointer'>
          <input type='checkbox' className='w-4 h-4 accent-blue-600 rounded'
            checked={form.hasVariants}
            onChange={(e) => patch({
              hasVariants: e.target.checked,
              variants:    e.target.checked ? form.variants : [],
            })}
          />
          <span className='text-sm text-gray-700'>
            Has variants{' '}
            <span className='text-gray-400'>(dynamic attributes — each variant has multiple images)</span>
          </span>
        </label>

        {form.hasVariants && (
          <VariantEditor variants={form.variants} onChange={(v) => patch({ variants: v })} />
        )}

        {/* Specifications */}
        <div>
          <span className='text-sm font-semibold text-gray-700 block mb-3'>Specifications</span>
          <SpecificationsEditor specs={form.specifications}
            onChange={(s) => patch({ specifications: s })} />
        </div>

        {/* Description */}
        <div>
          <span className='text-sm font-semibold text-gray-700 block mb-2'>Description</span>
          <TipTap content={form.description} onChange={(d) => patch({ description: d })} description='' />
        </div>
      </div>
    </div>
  );
}