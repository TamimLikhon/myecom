'use client';

import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

interface Variant {
  _id?: string;
  name?: string;
  price?: number;
  salePrice?: number;
  quantity?: number;
  imageUrl?: string;
  attributes?: { key: string; value: string }[];
}

interface CartProduct {
  _id: string;
  name: string;
  basePrice?: number;
  salePrice?: number;
  imageUrl: string;
  slug: string;
  variants?: Variant[];
}

interface CartItem {
  _id: string;
  productId: CartProduct;
  quantity: number;
  selectedvarriant: string;
}

export default function Cart() {
  const { data: session } = useSession();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCart = useCallback(async () => {
    const token = (session?.user as any)?.expressToken;
    if (!token) {
      setLoading(false);
      return;
    }
    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (result.ok) {
      const data = await result.json();
      setCartItems(data);
    }
    setLoading(false);
  }, [session]);

  useEffect(() => {
    if (session) fetchCart();
    else setLoading(false);
  }, [session, fetchCart]);

  const handleQuantityChange = async (itemId: string, newQty: number) => {
    if (newQty < 1) return;
    const token = (session?.user as any)?.expressToken;
    if (!token) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/${itemId}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ quantity: newQty }),
    });
    fetchCart();
  };

  const handleRemove = async (itemId: string) => {
    const token = (session?.user as any)?.expressToken;
    if (!token) return;
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/${itemId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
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

  const total = cartItems.reduce((sum, item) => {
    const variant = (item.productId?.variants || []).find(
      (v) => v._id && v._id.toString() === item.selectedvarriant?.toString()
    );
    const price = variant?.salePrice ?? variant?.price ?? item.productId?.salePrice ?? item.productId?.basePrice ?? 0;
    return sum + price * item.quantity;
  }, 0);

  return (
    <div className='space-y-3'>
      {cartItems.map((item) => {
        const product = item.productId;
        const variant = (product?.variants || []).find(
          (v) => v._id && v._id.toString() === item.selectedvarriant?.toString()
        );
        const imgSrc = variant?.imageUrl || product?.imageUrl;
        const variantPrice = variant?.salePrice ?? variant?.price;
        const lineTotal = (variantPrice ?? product?.salePrice ?? product?.basePrice ?? 0) * item.quantity;
        const attributes = (variant?.attributes || []).filter((a) => a.key && a.value);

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
                  alt={product?.name || 'Product'}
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
                {product?.name || 'Product'}
                {variant?.name ? <span className='text-base-content/50'> · {variant.name}</span> : null}
              </Link>
              {attributes.length > 0 && (
                <p className='text-xs text-base-content/50 mt-0.5'>
                  {attributes.map((a) => `${a.key}: ${a.value}`).join(' · ')}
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

            <p className='text-sm font-semibold'>${lineTotal.toFixed(2)}</p>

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
