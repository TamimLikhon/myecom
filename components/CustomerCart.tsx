'use client';

import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

interface CartProduct {
  _id: string;
  productName: string;
  price: number;
  imageUrl: string;
  slug: string;
}

interface CartItem {
  _id: string;
  productId: CartProduct;
  quantity: number;
  selectedColor: string;
  selectedStorage: string;
  selectedRegion: string;
}

export default function Cart() {
  const { data: session } = useSession();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/cart`,
        {
          headers: { 'x-user-id': (session?.user as any)?.mongoId || '' },
        }
      );
      const data = await res.json();
      if (res.ok) {
        setCartItems(data.data);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (session) fetchCart();
    else setLoading(false);
  }, [session, fetchCart]);

  const handleQuantityChange = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/${itemId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': (session?.user as any)?.mongoId || '',
      },
      body: JSON.stringify({ quantity: newQty }),
    });
    fetchCart();
  };

  const handleRemove = async (itemId: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/${itemId}`, {
      method: 'DELETE',
      headers: { 'x-user-id': (session?.user as any)?.mongoId || '' },
    });
    fetchCart();
  };

  if (loading) {
    return (
      <div className='flex justify-center py-8'>
        <span className='loading loading-spinner'></span>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className='text-center py-8'>
        <p className='text-base-content/50'>Your cart is empty.</p>
        <Link href='/products' className='btn btn-sm btn-primary mt-3'>
          Browse Products
        </Link>
      </div>
    );
  }

  const total = cartItems.reduce(
    (sum, item) => sum + (item.productId?.price || 0) * item.quantity,
    0
  );

  return (
    <div className='space-y-3'>
      {cartItems.map((item) => {
        const product = item.productId;
        const imgSrc = product?.imageUrl;
        const attributes = [
          item.selectedColor && item.selectedColor,
          item.selectedStorage && item.selectedStorage,
          item.selectedRegion && item.selectedRegion,
        ].filter(Boolean);

        return (
          <div
            key={item._id}
            className='flex items-center gap-3 rounded-lg border border-base-content/10 bg-base-100 p-3'
          >
            <Link
              href={product?.slug ? `/products/${product.slug}` : '#'}
              className='relative h-14 w-14 shrink-0 overflow-hidden rounded bg-base-300'
            >
              {imgSrc ? (
                <Image
                  src={imgSrc}
                  alt={product?.productName || 'Product'}
                  fill
                  sizes='56px'
                  className='object-cover'
                />
              ) : (
                <div className='flex h-full items-center justify-center text-xs text-base-content/40'>
                  No img
                </div>
              )}
            </Link>

            <div className='flex-1 min-w-0'>
              <Link
                href={product?.slug ? `/products/${product.slug}` : '#'}
                className='text-sm font-medium truncate hover:text-primary transition-colors'
              >
                {product?.productName || 'Product'}
              </Link>
              {attributes.length > 0 && (
                <p className='text-xs text-base-content/50 mt-0.5'>
                  {attributes.join(' · ')}
                </p>
              )}
              <div className='flex items-center gap-2 mt-1'>
                <button
                  className='btn btn-xs btn-outline'
                  onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                  disabled={item.quantity <= 1}>
                  −
                </button>
                <span className='text-sm'>{item.quantity}</span>
                <button
                  className='btn btn-xs btn-outline'
                  onClick={() => handleQuantityChange(item._id, item.quantity + 1)}>
                  +
                </button>
              </div>
            </div>

            <p className='text-sm font-semibold'>
              ${((product?.price ?? 0) * item.quantity).toFixed(2)}
            </p>

            <button
              className='btn btn-xs btn-ghost text-error'
              onClick={() => handleRemove(item._id)}>
              ×
            </button>
          </div>
        );
      })}

      <div className='text-right font-bold text-lg pt-2 border-t border-base-content/10'>
        Total: ${total.toFixed(2)}
      </div>
    </div>
  );
}
