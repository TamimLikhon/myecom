'use client';

import { useSession } from 'next-auth/react';
import { useState } from 'react';

interface CartComponentProps {
  productId: string;
  selectedVariantId?: string;
  quantity?: number;
  disabled?: boolean;
  label?: string;
  onSuccess?: () => void;
}

export default function CartComponent({
  productId,
  selectedVariantId,
  quantity = 1,
  disabled = false,
  label = 'Add to Cart',
  onSuccess,
}: CartComponentProps) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [shake, setShake] = useState(false);

  const handleAddToCart = async () => {
    if (loading || disabled) return;

    if (!session?.user) {
      setMessage('Please sign in to add items to cart');
      setIsError(true);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    const token = session.user.expressToken;
    if (!token) {
      setMessage('Authentication error — please sign in again');
      setIsError(true);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    setLoading(true);
    setMessage('');
    setIsError(false);

    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/cart/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId,
        quantity,
        selectedvarriant: selectedVariantId || productId,
      }),
    });

    const resultData = await result.json();
    setLoading(false);

    if (!resultData.success) {
      setMessage(resultData.message || 'Failed to add to cart');
      setIsError(true);
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }

    setSuccess(true);
    setMessage('Added to cart!');
    onSuccess?.();
    setTimeout(() => setSuccess(false), 1400);
  };

  return (
    <div className='flex flex-col gap-1 w-full sm:w-auto'>
      <button
        type='button'
        onClick={handleAddToCart}
        disabled={loading || disabled}
        className={`btn btn-primary w-full sm:w-auto rounded-lg font-semibold transition-all ${
          shake ? 'animate-[shake_0.4s_ease-in-out]' : ''
        } ${success ? 'bg-success border-success text-success-content' : ''}`}
      >
        {loading ? (
          <span className='loading loading-spinner loading-sm' />
        ) : success ? (
          '✓ Added'
        ) : (
          label
        )}
      </button>
      {message && (
        <span className={`text-xs ${isError ? 'text-error' : 'text-success'}`}>{message}</span>
      )}
    </div>
  );
}
