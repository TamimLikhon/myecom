import Image from 'next/image';
import Link from 'next/link';

interface ProductData {
	_id: string;
	name: string;
	slug: string;
	imageUrl: string[];
	basePrice?: number;
	salePrice?: number;
	hasVariants?: boolean;
	variants?: { price: number; salePrice?: number }[];
}

interface CategoryData {
	_id: string;
	name: string;
	slug?: string;
}

interface ActiveOffer {
	_id: string;
	offerName: string;
	discountPercentage: number;
	offerstartDate: string;
	offerendDate: string;
	productId?: ProductData;
	categoryId?: CategoryData;
	subcategoryId?: CategoryData;
}

async function fetchActiveOffers(): Promise<ActiveOffer[]> {
	try {
		const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/active`, {
			cache: 'no-store',
		});
		if (!res.ok) return [];
		const data = await res.json();
		return data.data || [];
	} catch {
		return [];
	}
}

function formatPrice(p: number) {
	return Number(p).toFixed(2);
}

function discountPrice(original: number, discount: number) {
	return (original * (1 - discount / 100)).toFixed(2);
}

function formatDate(d: string) {
	return new Date(d).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	});
}

function getOfferLink(offer: ActiveOffer) {
	if (offer.productId?.slug) {
		return `/products/${offer.productId.slug}`;
	}
	if (offer.subcategoryId?.name) {
		return `/products/category/all/${offer.subcategoryId.name.toLowerCase().replace(/\s+/g, '-')}`;
	}
	if (offer.categoryId?.name) {
		return `/products/category/${offer.categoryId.name.toLowerCase().replace(/\s+/g, '-')}`;
	}
	return '/products';
}

export default async function ProductOffersPage() {
	const offers = await fetchActiveOffers();

	if (offers.length === 0) {
		return (
			<div className="max-w-7xl mx-auto px-5 py-20">
				<h1 className="text-3xl font-bold mb-4">Offers</h1>
				<p className="text-white/60">No active offers right now. Check back later!</p>
			</div>
		);
	}

	return (
		<div className="max-w-7xl mx-auto px-5 py-10 sm:px-8">
			<h1 className="text-3xl font-bold mb-8">Active Offers</h1>

			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
				{offers.map((offer) => {
					const product = offer.productId;
					const category = offer.categoryId;
					const subcategory = offer.subcategoryId;

					let targetName = 'Multiple Items';
					let targetType = 'General';
					if (product) {
						targetName = product.name;
						targetType = 'product';
					} else if (subcategory) {
						targetName = subcategory.name;
						targetType = 'subcategory';
					} else if (category) {
						targetName = category.name;
						targetType = 'category';
					}

					const img = product?.imageUrl?.[0] || null;

					let displayPrice = product?.salePrice || product?.basePrice || 0;
					let hasRange = false;
					let variantMinPrice = 0;
					let variantMaxPrice = 0;

					if (product?.hasVariants && product.variants?.length) {
						const prices = product.variants.map((v) => v.salePrice || v.price);
						variantMinPrice = Math.min(...prices);
						variantMaxPrice = Math.max(...prices);
						displayPrice = variantMinPrice;
						hasRange = variantMinPrice !== variantMaxPrice;
					}

					return (
						<Link
							key={offer._id}
							href={getOfferLink(offer)}
							className="card bg-slate-800 shadow-xl hover:cursor-pointer hover:ring-2 hover:ring-emerald-500/50 transition"
						>
							{img ? (
								<Image
									src={img}
									alt={offer.offerName}
									width={400}
									height={250}
									className="object-cover h-48 w-full"
									loading="eager"
								/>
							) : (
								<div className="h-48 w-full bg-slate-700 flex items-center justify-center text-slate-500 text-sm">
									No image
								</div>
							)}

							<div className="card-body p-5 gap-2">
								<div className="flex items-center gap-2 flex-wrap">
									<h2 className="card-title text-lg">{offer.offerName}</h2>
									<span className="badge bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
										{offer.discountPercentage}% OFF
									</span>
								</div>

								<p className="text-sm text-slate-400">
									{targetType === 'product'
										? `For Product: ${targetName}`
										: `Category: ${targetName}`}
								</p>

								{product && (
									<div className="mt-1">
										{hasRange ? (
											<p className="text-emerald-400 font-semibold">
												${discountPrice(variantMinPrice, offer.discountPercentage)} – $
												{discountPrice(variantMaxPrice, offer.discountPercentage)}
											</p>
										) : (
											<p className="text-emerald-400 font-semibold">
												${discountPrice(displayPrice, offer.discountPercentage)}
											</p>
										)}
										<p className="text-white/40 text-xs line-through">
											{hasRange
												? `$${formatPrice(variantMinPrice)} – $${formatPrice(variantMaxPrice)}`
												: `$${formatPrice(displayPrice)}`}
										</p>
									</div>
								)}

								<p className="text-xs text-slate-500 mt-2">
									{formatDate(offer.offerstartDate)} – {formatDate(offer.offerendDate)}
								</p>
							</div>
						</Link>
					);
				})}
			</div>
		</div>
	);
}
