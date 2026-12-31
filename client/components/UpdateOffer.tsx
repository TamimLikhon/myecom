'use client';

import Input from '@/components/Input';
import Select from '@/components/Select';
import SubmitButton from '@/components/SubmitButton';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ToastProvider';
import Loader from '@/components/Loader';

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

interface OfferFormData {
  offerName: string;
  discountPercentage: string;
  offerstartDate: string;
  offerendDate: string;
  categoryId: string;
  subcategoryId: string;
  productId: string;
}

export default function UpdateOffer() {
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;
  const router = useRouter();
  const params = useParams<{ offerId: string }>();
  const offerId = params.offerId;

  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<InventoryItem[]>([]);
  const [loadingDeps, setLoadingDeps] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [data, setData] = useState<OfferFormData>({
    offerName: '',
    discountPercentage: '',
    offerstartDate: '',
    offerendDate: '',
    categoryId: '',
    subcategoryId: '',
    productId: '',
  });

  useEffect(() => {
    if (!offerId) return;
    const fetchData = async () => {
      try {
        const [offerRes, catRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/${offerId}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`, {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
        ]);
        const [offerData, catData] = await Promise.all([offerRes.json(), catRes.json()]);
        if (catData.success && catData.data) setCategories(catData.data);

        const offer = offerData ?? {};
        const toDateInput = (dateStr?: string) =>
          dateStr ? new Date(dateStr).toISOString().split('T')[0] : '';

        const catId = typeof offer.categoryId === 'string' ? offer.categoryId : offer.categoryId?._id ?? '';
        const subId = typeof offer.subcategoryId === 'string' ? offer.subcategoryId : offer.subcategoryId?._id ?? '';
        const prodId = typeof offer.productId === 'string' ? offer.productId : offer.productId?._id ?? '';

        setData({
          offerName: offer.offerName ?? '',
          discountPercentage: offer.discountPercentage != null ? String(offer.discountPercentage) : '',
          offerstartDate: toDateInput(offer.offerstartDate),
          offerendDate: toDateInput(offer.offerendDate),
          categoryId: catId,
          subcategoryId: subId,
          productId: prodId,
        });

        if (catId) {
          const subRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/by-category/${catId}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          });
          if (subRes.ok) {
            const subData = await subRes.json();
            setSubcategories(subData);
          }

          if (subId) {
            const prodRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/subcategory/${subId}/products`, {
              headers: { 'Authorization': `Bearer ${token}` },
            });
            if (prodRes.ok) {
              const prodData = await prodRes.json();
              setProducts(prodData);
            }
          } else {
            const prodRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/category/${catId}/products`, {
              headers: { 'Authorization': `Bearer ${token}` },
            });
            if (prodRes.ok) {
              const prodData = await prodRes.json();
              setProducts(prodData);
            }
          }
        }
      } catch (err) {
        show({ type: 'error', message: err instanceof Error ? err.message : 'Load failed' });
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [offerId, show]);

  const handleCategoryChange = async (nextCategoryId: string) => {
    setData({ ...data, categoryId: nextCategoryId, subcategoryId: '', productId: '' });
    setSubcategories([]);
    setProducts([]);
    if (!nextCategoryId) return;

    setLoadingDeps(true);
    try {
      const [subRes, prodRes] = await  Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/by-category/${nextCategoryId}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/category/${nextCategoryId}/products`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
      ]);
      if (subRes.ok) {
        const subData = await subRes.json();
        setSubcategories(subData);
      }
      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData);
      }
    } catch {
      setSubcategories([]);
      setProducts([]);
    } finally {
      setLoadingDeps(false);
    }
  };

  const handleSubcategoryChange = async (nextSubId: string) => {
    setData({ ...data, subcategoryId: nextSubId, productId: '' });
    setProducts([]);

    if (nextSubId) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/subcategory/${nextSubId}/products`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (res.ok) {
          const prodData = await res.json();
          setProducts(prodData);
        }
      } catch {
        setProducts([]);
      }
    } else if (data.categoryId) {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/category/${data.categoryId}/products`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        if (res.ok) {
          const prodData = await res.json();
          setProducts(prodData);
        }
      } catch {
        setProducts([]);
      }
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!data.categoryId && !data.subcategoryId && !data.productId) {
      show({ type: 'error', message: 'Pick at least a category, subcategory, or product.' });
      return;
    }

    setSubmitting(true);

    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/update-offer/${offerId}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        offerName: data.offerName,
        discountPercentage: parseFloat(data.discountPercentage),
        offerstartDate: data.offerstartDate,
        offerendDate: data.offerendDate,
        categoryId: data.categoryId || undefined,
        subcategoryId: data.subcategoryId || undefined,
        productId: data.productId || undefined,
      }),
    });

    if (result.ok) {
      show({ type: 'success', message: 'Offer updated!' });
      router.replace('/admin-controls/offers');
    } else {
      show({ type: 'error', message: result.statusText || 'Update failed' });
    }
    setSubmitting(false);
  };

  if (loading) return <Loader label='Loading offer…' />;

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-6'>
      <div className='flex items-center gap-3 pb-4 mb-5 border-b border-gray-100'>
        <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50'>
          <span className='text-blue-600 text-sm font-bold'>✎</span>
        </div>
        <h2 className='text-lg font-bold text-gray-900'>Update Offer</h2>
      </div>

      <form onSubmit={handleSubmit} className='space-y-5'>
        <Input
          label='Offer Name'
          type='text'
          name='offerName'
          placeholder='Summer Sale 2026'
          required
          value={data.offerName}
          onChange={(e) => setData({ ...data, offerName: e.target.value })}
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
          value={data.discountPercentage}
          onChange={(e) => setData({ ...data, discountPercentage: e.target.value })}
        />
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <Input
            label='Start Date'
            type='date'
            name='offerstartDate'
            required
            value={data.offerstartDate}
            onChange={(e) => setData({ ...data, offerstartDate: e.target.value })}
          />
          <Input
            label='End Date'
            type='date'
            name='offerendDate'
            required
            value={data.offerendDate}
            onChange={(e) => setData({ ...data, offerendDate: e.target.value })}
          />
        </div>

        <Select
          label='Apply to Category (optional)'
          name='categoryId'
          placeholder='None'
          value={data.categoryId}
          onChange={(e) => handleCategoryChange(e.target.value)}
          options={categories.map((c) => ({ value: c._id, label: c.name }))}
        />
        <Select
          label='Apply to Subcategory (optional)'
          name='subcategoryId'
          placeholder={!data.categoryId ? 'Select a category first' : loadingDeps ? 'Loading…' : 'None'}
          value={data.subcategoryId}
          onChange={(e) => handleSubcategoryChange(e.target.value)}
          options={subcategories.map((s) => ({ value: s._id, label: s.name }))}
          disabled={!data.categoryId}
        />
        <Select
          label='Apply to Product (optional)'
          name='productId'
          placeholder={!data.categoryId ? 'Select a category first' : 'None'}
          value={data.productId}
          onChange={(e) => setData({ ...data, productId: e.target.value })}
          options={products.map((p) => ({ value: p._id, label: p.name }))}
          disabled={!data.categoryId}
        />

        <p className='text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2'>
          At least one of Category, Subcategory, or Product must be selected.
        </p>

        <div className='flex justify-end pt-2'>
          <SubmitButton label='Save Changes' pending={submitting} pendingLabel='Saving…' />
        </div>
      </form>
    </div>
  );
}
