import CartComponent from '@/components/CartComponent';
import CompareComponent from '@/components/CompareComponent';
import Image from 'next/image';

interface Product {
	_id: string;
	slug: string;
	productName: string;
	title: string;
	description: string;
	shortDescription: string;
	price: number;
	category: { _id: string; name: string };
	imageUrl: string | string[];
	activeOffer?: {
		_id: string;
		offerName: string;
		discountPercentage: number;
		offerstartDate: string;
		offerendDate: string;
	};
}

const fetchProduct = async (slug: string): Promise<Product | null> => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/inventory/${slug}`,
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const data = await res.json();
      return data.data;
    }
    return null;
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

	const name = product.productName || product.title;
	const description = product.description || product.shortDescription || '';
	const imageSrc = Array.isArray(product.imageUrl) ? product.imageUrl[0] : product.imageUrl;

	return (
		<main className='min-h-screen py-12'>
			<div className='mx-auto max-w-5xl px-5 sm:px-8'>
				<div className='grid grid-cols-1 gap-10 md:grid-cols-2'>
					<div className='relative aspect-square overflow-hidden rounded-lg bg-slate-200'>
						{imageSrc ? (
							<Image
								src={imageSrc}
								alt={name}
								fill
								sizes='(max-width: 768px) 100vw, 50vw'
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
							{product.category?.name && (
								<p className='text-sm font-semibold uppercase tracking-wider text-emerald-400'>
									{product.category.name}
								</p>
							)}
							<h1 className='mt-2 text-3xl font-bold'>
								{name}
							</h1>
						</div>

						{product.activeOffer ? (
							<div className='flex items-center gap-3 flex-wrap'>
								<p className='text-2xl font-bold text-emerald-400'>
									${(product.price * (1 - product.activeOffer.discountPercentage / 100)).toFixed(2)}
								</p>
								<p className='text-lg text-base-content/50 line-through'>
									${product.price}
								</p>
								<span className='badge badge-sm bg-emerald-500/20 text-emerald-400 border-emerald-500/30'>
									{product.activeOffer.discountPercentage}% OFF
								</span>
							</div>
						) : (
							<p className='text-2xl font-bold'>
								${product.price}
							</p>
						)}

						<p className='leading-relaxed text-white/70'
							dangerouslySetInnerHTML={{ __html: description }}
						/>

						<div className='pt-4 border-t border-white/10 flex flex-wrap items-center gap-4'>
							<CartComponent productId={product._id} />
							<CompareComponent productId={product._id} />
						</div>
					</div>
				</div>
			</div>
		</main>
	);
}
