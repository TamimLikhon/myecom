'use client';

import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import ProductCard from '@/components/ProductsCard';
import ScrollMsg from '@/components/ScrollMsg';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface ProductItem {
	_id: string;
	title: string;
	Description: string;
	price: number;
	category: string;
	imageURL: string[];
}

export default function AllProducts() {
	const [products, setProducts] = useState<ProductItem[]>([]);
	const [page, setPage] = useState(1);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');
	const [end, setEnd] = useState(false);
	const router = useRouter();

	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);

			try {
				const response = await fetch(`/api/allProducts?page=${page}`);

				if (!response.ok) {
					throw new Error(`Http error! Status: ${response.status}`);
				}

				const dataArr = await response.json();

				if (!dataArr.products) {
					setError('Data not received');
					return;
				}

				if (dataArr.products.length < 1) {
					setEnd(true);
				}

				setProducts((prev) => [...prev, ...dataArr.products]);
			} catch (error) {
				setError(error instanceof Error ? error.message : 'Something went wrong');
			} finally {
				setLoading(false);
			}
		};
		fetchData();
	}, [page]);

	const handleScroll = () => {
		if (
			window.innerHeight + document.documentElement.scrollTop + 1 >=
			document.documentElement.scrollHeight
		) {
			if (!end) {
				setPage((prev) => prev + 1);
			}
		}
	};

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		return () => window.removeEventListener('scroll', handleScroll);
	});

	return (
		<div>
			<div className='flex flex-wrap items-center justify-between pl-7 pr-5 py-4'>
				<h2 className='font-bold text-lg'>All News</h2>
				<div className='flex justify-between flex-wrap'>
					<button
						className='bg-primary h-12 w-28 rounded-md'
						onClick={() => router.push('/admin-controls/posts/add-new')}>
						Add
					</button>
				</div>
			</div>
			<div className='flex px-6 py-2 gap-5 flex-wrap w-full justify-center md:justify-stretch'>
				{!products ? (
					<MsgShower msg={'No Products Available'} />
				) : (
					products.map((item) => {
						return <ProductCard key={item?._id} products={item} />;
					})
				)}
				{loading && <Loader />}
				{error && <ScrollMsg msg={error} />}
				{end && <ScrollMsg msg={'No further Products!'} />}
			</div>
		</div>
	);
}
