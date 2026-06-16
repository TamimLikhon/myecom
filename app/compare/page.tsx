'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';

interface Product {
	_id: string;
	productName: string;
	title: string;
	price: number;
	imageUrl: string | string[];
	description: string;
	category: { _id: string; name: string };
}

export default function ComparePage() {
	const { data: session } = useSession();
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState('');

	const fetchCompare = async () => {
		setLoading(true);
		setError('');

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/api/compare`,
				{ headers: { 'x-user-id': (session?.user as any)?.mongoId || '' } }
			);

			if (!res.ok) {
				const data = await res.json();
				setError(data.message || 'Failed to load compare list');
				return;
			}

			const data = await res.json();
			const compareDoc = data.data;
			const productIds = compareDoc?.productIds || [];
			setProducts(Array.isArray(productIds) ? productIds : []);
		} catch {
			setError('Something went wrong');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchCompare();
	}, []);

	const handleRemove = async (productId: string) => {
		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_URL}/api/compare/${productId}`,
				{
					method: 'DELETE',
					headers: { 'x-user-id': (session?.user as any)?.mongoId || '' },
				}
			);

			if (res.ok) {
				setProducts((prev) => prev.filter((p) => p._id !== productId));
			}
		} catch {
			// ignore
		}
	};

	if (loading) return <Loader />;
	if (error) return <MsgShower msg={error} />;

	return (
		<main className='min-h-screen bg-[#f6f7f4] py-12'>
			<div className='mx-auto max-w-7xl px-5 sm:px-8'>
				<h1 className='text-3xl font-bold text-slate-950 mb-8'>
					Compare Products
				</h1>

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
											alt={product.productName || product.title}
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
										{product.productName || product.title}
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
