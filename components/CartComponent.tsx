'use client';

import { useSession } from 'next-auth/react';
import { useState } from 'react';

interface CartComponentProps {
	productId: string;
	selectedColor?: string;
	selectedStorage?: string;
	selectedRegion?: string;
}

export default function CartComponent({ productId, selectedColor = '', selectedStorage = '', selectedRegion = '' }: CartComponentProps) {
	const { data: session } = useSession();
	const [quantity, setQuantity] = useState(1);
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState('');
	const [isError, setIsError] = useState(false);

	const handleAddToCart = async () => {
		setLoading(true);
		setMessage('');
		setIsError(false);

		if (!session?.user) {
			setMessage('Please sign in to add items to cart');
			setIsError(true);
			setLoading(false);
			return;
		}

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/api/cart/add`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'x-user-id': (session.user as any).mongoId || '',
					},
					body: JSON.stringify({ productId, quantity, selectedColor, selectedStorage, selectedRegion }),
				}
			);

			const data = await res.json();

			if (!res.ok) {
				setMessage(data.message || 'Failed to add to cart');
				setIsError(true);
				return;
			}

			setMessage('Added to cart!');
		} catch {
			setMessage('Network error — is the server running?');
			setIsError(true);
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
			{message && (
				<span className={`text-sm ${isError ? 'text-red-500' : 'text-emerald-600'}`}>
					{message}
				</span>
			)}
		</div>
	);
}
