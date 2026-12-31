'use client';

import Input from '@/components/Input';
import Select from '@/components/Select';
import SubmitButton from '@/components/SubmitButton';
import { FormEvent, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ToastProvider';

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
}

interface InventoryItem {
  _id: string;
  name: string;
}

interface Props {
  onCreated?: () => void;
}

export default function CreateOffer({ onCreated }: Props) {
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;

  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [loadingDeps, setLoadingDeps] = useState(false);

  const [offerName, setOfferName] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [productId, setProductId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`, {
      headers: { 'Authorization': `Bearer ${token}` },
    })
      .then(async (res) => {
        const resultData = await res.json();
        if (resultData.success && resultData.data) setCategories(resultData.data);
      })
      .catch(() => undefined);
  }, [token]);

  const handleCategoryChange = async (nextCategoryId: string) => {
    setCategoryId(nextCategoryId);
    setSubcategoryId('');
    setProductId('');
    setSubcategories([]);
    setProducts([]);
    if (!nextCategoryId) return;

    setLoadingDeps(true);
    try {
      const [subRes, prodRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/by-category/${nextCategoryId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/category/${nextCategoryId}/products`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
      ]);
      const [subData, prodData] = await Promise.all([subRes.json(), prodRes.json()]);
      if (subData.success && subData.data) setSubcategories(subData.data);
      if (prodData.success && prodData.data) setProducts(prodData.data);
    } catch {
      setSubcategories([]);
      setProducts([]);
    } finally {
      setLoadingDeps(false);
    }
  };

  const handleSubcategoryChange = async (nextSubId: string) => {
    setSubcategoryId(nextSubId);
    setProductId('');
    setProducts([]);

    if (nextSubId) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/subcategory/${nextSubId}/products`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const resultData = await res.json();
        if (resultData.success && resultData.data) setProducts(resultData.data);
      } catch {
        setProducts([]);
      }
    } else if (categoryId) {
      // Reload products at category level
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/category/${categoryId}/products`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const resultData = await res.json();
        if (resultData.success && resultData.data) setProducts(resultData.data);
      } catch {
        setProducts([]);
      }
    }
  };

  const reset = () => {
    setOfferName('');
    setDiscountPercentage('');
    setStartDate('');
    setEndDate('');
    setCategoryId('');
    setSubcategoryId('');
    setProductId('');
    setSubcategories([]);
    setProducts([]);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!categoryId && !subcategoryId && !productId) {
      show({ type: 'error', message: 'Pick at least a category, subcategory, or product.' });
      return;
    }

    setSubmitting(true);

    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/create-offer`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        offerName,
        discountPercentage: parseFloat(discountPercentage),
        offerstartDate: startDate,
        offerendDate: endDate,
        categoryId: categoryId || undefined,
        subcategoryId: subcategoryId || undefined,
        productId: productId || undefined,
      }),
    });

    const resultData = await result.json();
    if (resultData.success) {
      show({ type: 'success', message: 'Offer created!' });
      reset();
      onCreated?.();
    } else {
      show({ type: 'error', message: resultData.message || 'Create failed' });
    }
    setSubmitting(false);
  };

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-6 max-w-2xl mx-auto'>
      <div className='flex items-center gap-3 pb-4 mb-5 border-b border-gray-100'>
        <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50'>
          <span className='text-blue-600 text-sm font-bold'>+</span>
        </div>
        <h2 className='text-lg font-bold text-gray-900'>Create Offer</h2>
      </div>

      <form onSubmit={handleSubmit} className='space-y-5'>
        <Input
          label='Offer Name'
          type='text'
          name='offerName'
          placeholder='Summer Sale 2026'
          required
          value={offerName}
          onChange={(e) => setOfferName(e.target.value)}
        />
        <Input
          label='Discount Percentage'
          type='number'
          name='discountPercentage'
          placeholder='10'
          required
          min={0}
          max={100}
          step='0.01'
          value={discountPercentage}
          onChange={(e) => setDiscountPercentage(e.target.value)}
        />
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <Input
            label='Start Date'
            type='date'
            name='offerstartDate'
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label='End Date'
            type='date'
            name='offerendDate'
            required
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <Select
          label='Apply to Category (optional)'
          name='categoryId'
          placeholder='None'
          value={categoryId}
          onChange={(e) => handleCategoryChange(e.target.value)}
          options={categories.map((c) => ({ value: c._id, label: c.name }))}
        />
        <Select
          label='Apply to Subcategory (optional)'
          name='subcategoryId'
          placeholder={!categoryId ? 'Select a category first' : loadingDeps ? 'Loading…' : 'None'}
          value={subcategoryId}
          onChange={(e) => handleSubcategoryChange(e.target.value)}
          options={subcategories.map((s) => ({ value: s._id, label: s.name }))}
          disabled={!categoryId}
        />
        <Select
          label='Apply to Product (optional)'
          name='productId'
          placeholder={!categoryId ? 'Select a category first' : 'None'}
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          options={products.map((p) => ({ value: p._id, label: p.name }))}
          disabled={!categoryId}
        />

        <p className='text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2'>
          At least one of Category, Subcategory, or Product must be selected.
        </p>

        <div className='flex justify-end pt-2'>
          <SubmitButton label='Create Offer' pending={submitting} pendingLabel='Creating…' />
        </div>
      </form>
    </div>
  );
}
