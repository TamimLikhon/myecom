'use client';

import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CgArrowRight } from 'react-icons/cg';

export default function CategorizedProduct() {
	const [categoriesWithProducts, setCategoriesWithProducts] = useState<CategoryWithProducts[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	interface Category {
		_id: string;
		name: string;
	}

	interface product {
		_id: string;
		name: string;
		price: number;
		image: string;
	}
	interface CategoryWithProducts {
		category: Category;
		products: product[];
	}

	useEffect(() => {
		const fetchCategoriesWithProducts = async () => {
			try {
				const [catRes, prodRes] = await Promise.all([
					fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`),
					fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/inventory/categorized`),
				]);

				if (!catRes.ok || !prodRes.ok) throw new Error('Failed to fetch data');

				const catData = await catRes.json();
				const prodData = await prodRes.json();

				const categories = catData.data;
				const products = prodData.products;

				const catsWithProds = categories.map((category: { _id: string; name: string }) => ({
					category,
					products: products
						.filter((p: { category: string | { _id: string } }) => {
							const catId = typeof p.category === 'string' ? p.category : p.category?._id;
							return catId === category._id;
						})
						.slice(0, 4),
				}));

				setCategoriesWithProducts(catsWithProds);
			} catch (error) {
				if(error instanceof Error) {
					setError(error.message);
				} else {
					setError('An unknown error occurred');
				}
			} finally {
				setLoading(false);
			}
		};
		fetchCategoriesWithProducts();
	}, []);

	if (loading) return <Loader />;
	if (error) return <MsgShower msg={error} />;
	return (
		<div className='max-w-7xl mx-auto p-4'>
			{categoriesWithProducts.length === 0 ? (
				<p>No categories found!</p>
			) : (
				categoriesWithProducts.map(({ category, products }) => (
					<div key={category._id} className='mb-10'>
						<div className='flex justify-between'>
							<h2 className='text-2xl font-semibold mb-4'>{category.name}</h2>
							<Link
								className='text-primary underline flex items-center gap-2'
								href={`/products/category/${category?.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`}>
								View Category <CgArrowRight />
							</Link>
						</div>

						{products?.length > 0 ? (
							<div className='flex flex-wrap gap-3'>
								{products.map((item) => (
									<ProductCard key={item?._id} products={item} />
								))}
							</div>
						) : (
							<p className='text-gray-500'>No products in this category</p>
						)}
					</div>
				))
			)}
		</div>
	);
}
