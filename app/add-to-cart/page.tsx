'use client';

import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

interface CartProduct {
	_id: string;
	productName: string;
	title: string;
	price: number;
	imageUrl: string | string[];
}

interface CartItem {
	_id: string;
	productId: CartProduct;
	quantity: number;
}

export default function CartPage() {
	const { status, data: session } = useSession();
	const [cartItems, setCartItems] = useState<CartItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [message, setMessage] = useState('');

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
			setMessage('Failed to load cart');
		} finally {
			setLoading(false);
		}
	}, [session]);

	useEffect(() => {
		if (status === 'authenticated') {
			fetchCart();
		} else if (status === 'unauthenticated') {
			setLoading(false);
		}
	}, [status, fetchCart]);

	const handleQuantityChange = async (itemId: string, newQty: number) => {
		if (newQty < 1) return;
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/api/cart/${itemId}`,
				{
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
						'x-user-id': (session?.user as any)?.mongoId || '',
					},
					body: JSON.stringify({ quantity: newQty }),
				}
			);
			if (res.ok) {
				setCartItems((prev) =>
					prev.map((item) =>
						item._id === itemId ? { ...item, quantity: newQty } : item
					)
				);
			}
		} catch {
			setMessage('Failed to update quantity');
		}
	};

	const handleRemove = async (itemId: string) => {
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/api/cart/${itemId}`,
				{
					method: 'DELETE',
					headers: { 'x-user-id': (session?.user as any)?.mongoId || '' },
				}
			);
			if (res.ok) {
				setCartItems((prev) => prev.filter((item) => item._id !== itemId));
			}
		} catch {
			setMessage('Failed to remove item');
		}
	};

	const total = cartItems.reduce(
		(sum, item) => sum + (item.productId?.price || 0) * item.quantity,
		0
	);

	if (loading) {
		return (
			<div className='min-h-[60vh] flex items-center justify-center'>
				<span className='loading loading-spinner loading-lg'></span>
			</div>
		);
	}

	if (status === 'unauthenticated') {
		return (
			<div className='min-h-[60vh] flex flex-col items-center justify-center gap-4'>
				<p className='text-lg text-slate-600'>Please sign in to view your cart.</p>
				<Link href='/api/auth/signin' className='btn btn-primary'>
					Sign In
				</Link>
			</div>
		);
	}

	return (
		<main className='min-h-screen bg-[#f6f7f4] py-12'>
			<div className='mx-auto max-w-4xl px-5 sm:px-8'>
				<h1 className='text-3xl font-bold text-slate-950 mb-8'>Shopping Cart</h1>

				{message && (
					<div className='alert alert-warning mb-4'>{message}</div>
				)}

				{cartItems.length === 0 ? (
					<div className='text-center py-16'>
						<p className='text-lg text-slate-500 mb-4'>Your cart is empty.</p>
						<Link href='/categorized' className='btn btn-primary'>
							Browse Products
						</Link>
					</div>
				) : (
					<div className='flex flex-col gap-6'>
						<div className='space-y-4'>
							{cartItems.map((item) => (
								<div
									key={item._id}
									className='flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-4'
								>
									<div className='relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-slate-100'>
										{(Array.isArray(item.productId?.imageUrl) ? item.productId.imageUrl[0] : item.productId?.imageUrl) ? (
											<Image
												src={Array.isArray(item.productId.imageUrl) ? item.productId.imageUrl[0] : item.productId.imageUrl}
												alt={item.productId.productName || item.productId.title}
												fill
												className='object-cover'
											/>
										) : (
											<div className='flex h-full items-center justify-center text-xs text-slate-400'>
												No img
											</div>
										)}
									</div>

									<div className='flex-1 min-w-0'>
										<h3 className='font-semibold text-slate-950 truncate'>
											{item.productId?.productName || item.productId?.title || 'Product'}
										</h3>
										<p className='text-sm text-slate-500'>
											${item.productId?.price ?? 0} each
										</p>
									</div>

									<div className='flex items-center gap-2'>
										<button
											className='btn btn-sm btn-outline'
											onClick={() =>
												handleQuantityChange(item._id, item.quantity - 1)
											}
											disabled={item.quantity <= 1}>
											−
										</button>
										<span className='w-8 text-center font-medium'>
											{item.quantity}
										</span>
										<button
											className='btn btn-sm btn-outline'
											onClick={() =>
												handleQuantityChange(item._id, item.quantity + 1)
											}>
											+
										</button>
									</div>

									<p className='w-24 text-right font-semibold text-slate-950'>
										${((item.productId?.price ?? 0) * item.quantity).toFixed(2)}
									</p>

									<button
										className='btn btn-sm btn-ghost text-red-500'
										onClick={() => handleRemove(item._id)}>
										Remove
									</button>
								</div>
							))}
						</div>

						<div className='rounded-lg border border-slate-200 bg-white p-6'>
							<div className='flex items-center justify-between'>
								<span className='text-lg font-semibold text-slate-950'>
									Total
								</span>
								<span className='text-2xl font-bold text-slate-950'>
									${total.toFixed(2)}
								</span>
							</div>
						</div>
					</div>
				)}
			</div>
		</main>
	);
}
