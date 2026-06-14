import CartComponent from '@/components/CartComponent';
import CompareComponent from '@/components/CompareComponent';
import Image from 'next/image';

interface Product {
	_id: string;
	title: string;
	description: string;
	price: number;
	category: string;
	imageUrl: string[];
}

const fetchProduct = async (id: string): Promise<Product | null> => {
	try {
		const res = await fetch(
			`${process.env.NEXT_PUBLIC_API_URL}/api/products/${id}`,
			{ next: { revalidate: 3600 } }
		);
		if (!res.ok) return null;
		const data = await res.json();
		return data.data;
	} catch {
		return null;
	}
};

export default async function ProductPage({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const { slug } = await params;
	const product = await fetchProduct(slug);

	if (!product) {
		return (
			<div className='min-h-[60vh] flex items-center justify-center'>
				<p className='text-lg text-slate-500'>Product not found.</p>
			</div>
		);
	}

	return (
		<main className='min-h-screen bg-[#f6f7f4] py-12'>
			<div className='mx-auto max-w-5xl px-5 sm:px-8'>
				<div className='grid grid-cols-1 gap-10 md:grid-cols-2'>
					<div className='relative aspect-square overflow-hidden rounded-lg bg-slate-200'>
						{product.imageUrl?.[0] ? (
							<Image
								src={product.imageUrl[0]}
								alt={product.title}
								fill
								className='object-cover'
							/>
						) : (
							<div className='flex h-full items-center justify-center text-slate-400'>
								No image
							</div>
						)}
					</div>

					<div className='flex flex-col gap-6'>
						<div>
							<p className='text-sm font-semibold uppercase tracking-wider text-emerald-700'>
								{product.category}
							</p>
							<h1 className='mt-2 text-3xl font-bold text-slate-950'>
								{product.title}
							</h1>
						</div>

						<p className='text-2xl font-bold text-slate-950'>
							${product.price}
						</p>

						<p className='leading-relaxed text-slate-600'>
							{product.description}
						</p>

						<div className='pt-4 border-t border-slate-200 flex flex-wrap items-center gap-4'>
							<CartComponent productId={product._id} />
							<CompareComponent productId={product._id} />
						</div>
					</div>
				</div>
			</div>
		</main>
	);
}
