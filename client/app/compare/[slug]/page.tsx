'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';

interface Product {
  _id: string;
  name: string;
  title: string;
  price: number;
  imageUrl: string | string[];
  description: string;
  category: { _id: string; name: string };
}

export default function CompareSlugPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { data: session } = useSession();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  const token = session?.user?.expressToken;

  useEffect(() => {
    if (!slug || !token) {
      Promise.resolve().then(() => setLoading(false));
      return;
    }

    const init = async () => {
      try {
        const addResult = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/compare/add`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ productId: slug }),
        });
        const addData = await addResult.json();
        if (addData.success) setAdded(true);
      } catch {
        // ignore
      }

      try {
        const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/compare`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        const resultData = await result.json();
        if (resultData.success && resultData.data) {
          const productIds = resultData.data.productIds || [];
          setProducts(Array.isArray(productIds) ? productIds : []);
        } else {
          setError(resultData.message || 'Failed to load compare list');
        }
      } catch {
        setError('Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [slug, token]);

  const handleRemove = async (productId: string) => {
    if (!token) return;
    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/compare/${productId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const resultData = await result.json();
    if (resultData.success) {
      setProducts((prev) => prev.filter((p) => p._id !== productId));
    }
  };

  if (loading) return <Loader />;
  if (error) return <MsgShower msg={error} />;

  return (
    <main className='min-h-screen bg-[#f6f7f4] py-12'>
      <div className='mx-auto max-w-7xl px-5 sm:px-8'>
        <h1 className='text-3xl font-bold text-slate-950 mb-2'>
          Compare Products
        </h1>
        {added && (
          <p className='text-sm text-emerald-600 mb-6'>
            Product added to compare
          </p>
        )}

        {products.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-20 text-center'>
            <p className='text-lg text-slate-500'>
              No products to compare.
            </p>
            <p className='text-sm text-slate-400 mt-2'>
              Browse products and add them to compare.
            </p>
          </div>
        ) : (
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'>
            {products.map((product) => (
              <div
                key={product._id}
                className='card bg-slate-800 shadow-xl rounded-lg overflow-hidden'>
                <figure>
                  {(Array.isArray(product.imageUrl) ? product.imageUrl[0] : product.imageUrl) ? (
                    <Image
                      src={Array.isArray(product.imageUrl) ? product.imageUrl[0] : product.imageUrl}
                      alt={product.name || product.title}
                      width={400}
                      height={300}
                      className='object-cover h-48 w-full'
                    />
                  ) : (
                    <div className='h-48 w-full bg-slate-700 flex items-center justify-center text-slate-400'>
                      No image
                    </div>
                  )}
                </figure>

                <div className='card-body bg-slate-900 text-gray-100 p-5'>
                  <h2 className='card-title text-lg font-bold'>
                    {product.name || product.title}
                  </h2>

                  <p className='text-xl font-bold text-emerald-400'>
                    ${product.price}
                  </p>

                  {product.category?.name && (
                    <p className='text-xs uppercase tracking-wider text-slate-400'>
                      {product.category.name}
                    </p>
                  )}

                  <p className='text-sm text-gray-300 line-clamp-3'>
                    {product.description}
                  </p>

                  <div className='card-actions justify-end mt-4'>
                    <button
                      className='btn btn-error btn-sm btn-outline'
                      onClick={() => handleRemove(product._id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
