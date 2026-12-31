'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function ProductCard({ products }) {
	const router = useRouter();
	const name = products.name || products.title || products.name || '';
	const imageUrl =
		(typeof products.imageUrl === 'string' && products.imageUrl) ||
		products.imageUrl?.[0] ||
		products.colorImages?.[0]?.urls?.[0] ||
		products.thumbnailURL ||
		null;

	const slug = products.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

	const isParent = products.isParent === true;
	const variantCount = products.variantCount ?? 0;
	const variantMinPrice = products.variantMinPrice;
	const variantMaxPrice = products.variantMaxPrice;
	const hasRange = variantMinPrice != null && variantMaxPrice != null && variantMinPrice !== variantMaxPrice;

	const basePrice = isParent && variantMinPrice != null ? variantMinPrice : products.price;
	const offer = products.activeOffer;

	const displayPrice = (p) =>
		offer ? (p * (1 - offer.discountPercentage / 100)).toFixed(2) : null;

	const formatPrice = (p) => Number(p).toFixed(2);

	return (
		<div
			onClick={() => router.push(`/products/${slug}`)}
			className='card hover:cursor-pointer md:w-96 sm:max-w-96 w-full bg-slate-800 shadow-xl rounded-lg overflow-hidden'>
			{imageUrl ? (
				<figure className='relative h-48 w-full bg-slate-700'>
					<Image
						src={imageUrl}
						alt={name}
						fill
						sizes='(max-width: 640px) 100vw, 384px'
						className='object-cover'
						loading='eager'
					/>
				</figure>
			) : (
				<figure className='h-48 w-full bg-slate-700 flex items-center justify-center text-slate-500 text-sm'>
					No image
				</figure>
			)}

			<div className='card-body bg-slate-900 text-gray-100 p-5 gap-2'>
				<h2 className='card-title text-lg font-bold hover:text-indigo-400 transition line-clamp-2'>
					{name}
				</h2>

				{isParent && variantCount > 0 && (
					<p className='text-xs text-slate-400 -mt-1'>
						{variantCount} variant{variantCount !== 1 ? 's' : ''}
					</p>
				)}

				<div className='mt-1'>
					{offer ? (
						<div className='flex items-center gap-2 flex-wrap'>
							{hasRange ? (
								<p className='text-emerald-400 font-semibold'>
									${displayPrice(variantMinPrice)} – ${displayPrice(variantMaxPrice)}
								</p>
							) : (
								<p className='text-emerald-400 font-semibold'>
									{isParent ? 'From ' : ''}${displayPrice(basePrice)}
								</p>
							)}
							{hasRange ? (
								<p className='text-white/40 text-xs line-through'>
									${formatPrice(variantMinPrice)} – ${formatPrice(variantMaxPrice)}
								</p>
							) : (
								<p className='text-white/40 text-xs line-through'>
									${formatPrice(basePrice)}
								</p>
							)}
							<span className='badge badge-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30'>
								{offer.discountPercentage}% OFF
							</span>
						</div>
					) : (
						<p className='text-emerald-400 font-semibold'>
							{hasRange
								? `$${formatPrice(variantMinPrice)} – $${formatPrice(variantMaxPrice)}`
								: isParent
									? `From $${formatPrice(basePrice)}`
									: `$${formatPrice(basePrice)}`}
						</p>
					)}
				</div>
			</div>
		</div>
	);
}
