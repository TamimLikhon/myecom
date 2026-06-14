'use client';

import { useState } from 'react';

interface CartComponentProps {
	productId: string;
}

export default function CartComponent({ productId }: CartComponentProps) {
	const [quantity, setQuantity] = useState(1);
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState('');

	const handleAddToCart = async () => {
		setLoading(true);
		setMessage('');

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/api/cart/add`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ productId, quantity }),
					credentials: 'include',
				}
			);

			const data = await res.json();

			if (!res.ok) {
				setMessage(data.message || 'Failed to add to cart');
				return;
			}

			setMessage('Added to cart!');
		} catch {
			setMessage('Something went wrong');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className='flex items-center gap-3'>
			<input
				type='number'
				min={1}
				value={quantity}
				onChange={(e) => setQuantity(Number(e.target.value))}
				className='input input-bordered w-20'
			/>
			<button
				className='btn btn-primary'
				onClick={handleAddToCart}
				disabled={loading}>
				{loading ? 'Adding...' : 'Add to Cart'}
			</button>
			{message && <span className='text-sm text-emerald-600'>{message}</span>}
		</div>
	);
}
