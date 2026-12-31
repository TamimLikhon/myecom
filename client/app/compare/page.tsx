'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { resolveBaseVariants, type BaseVariant, type RawVariant, type ProductParentLite } from '@/lib/comparison';
import ComparisonTable from '@/components/ComparisonTable';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';

type ProductDetail = BaseVariant;

export default function ComparePage() {
  const { data: session } = useSession();
  const [items, setItems] = useState<ProductDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = session?.user?.expressToken;

  useEffect(() => {
    if (!token) {
      Promise.resolve().then(() => {
        setLoading(false);
        setItems([]);
      });
      return;
    }

    let cancelled = false;
    const load = async () => {
      try {
        setLoading(true);
        const listRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/compare`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        const listData = await listRes.json();
        const rawIds = listData.data?.productIds || [];
        const productIds = rawIds.map((id: string | { _id: string }) => (typeof id === 'string' ? id : id._id));
        if (productIds.length === 0) {
          if (!cancelled) {
            setItems([]);
            setLoading(false);
          }
          return;
        }

        const fetched: ProductDetail[] = [];
        for (const productId of productIds) {
          const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/slug/${productId}`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
          });
          const productData = await result.json();
          const product = productData.data;
          if (!product) continue;
          const variants: RawVariant[] = (product.variants || []).map((v: RawVariant) => ({
            _id: v._id,
            name: v.name,
            price: v.price ?? 0,
            salePrice: v.salePrice,
            quantity: v.quantity ?? 0,
            imageUrl: v.imageUrl,
            attributes: v.attributes,
          }));
          const parentLite: ProductParentLite = {
            _id: product._id,
            name: product.name,
            slug: product.slug,
            imageUrl: product.imageUrl,
            basePrice: product.basePrice,
            salePrice: product.salePrice,
            quantity: product.quantity,
            category: product.category,
            specifications: product.specifications,
          };
          const baseList = resolveBaseVariants(variants, ['region', 'color'], parentLite);
          // Add one row per base variant (so e.g. 256GB and 512GB each show as columns).
          for (const base of baseList) {
            fetched.push({ ...base, productId: parentLite._id, productName: parentLite.name, productSlug: parentLite.slug, productImage: base.productImage || (parentLite.imageUrl || '') });
          }
        }
        if (!cancelled) {
          setItems(fetched);
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError('Failed to load comparison data');
          setLoading(false);
        }
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [token]);

  if (loading) return <Loader />;
  if (error) return <MsgShower msg={error} />;

  return (
    <main className='min-h-screen py-10 px-4 sm:px-6 max-w-7xl mx-auto'>
      <div className='mb-6 flex items-end justify-between flex-wrap gap-3'>
        <div>
          <h1 className='text-3xl font-bold'>Compare Products</h1>
          <p className='text-sm text-base-content/60 mt-1'>
            {items.length === 0
              ? 'Add products to compare from any product page.'
              : `Comparing ${items.length} option${items.length === 1 ? '' : 's'}.`}
          </p>
        </div>
      </div>
      <ComparisonTable items={items} />
    </main>
  );
}

interface RawProductPayload {
  _id: string;
  name: string;
  slug?: string;
  imageUrl?: string;
  basePrice?: number;
  salePrice?: number;
  quantity?: number;
  category?: { _id?: string; name?: string };
  specifications?: { key: string; value: string }[];
  variants?: Array<{
    _id?: string;
    name?: string;
    price?: number;
    salePrice?: number;
    quantity?: number;
    imageUrl?: string[] | string;
    attributes?: { key: string; value: string }[];
  }>;
}
