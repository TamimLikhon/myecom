import Image from 'next/image';
import Link from 'next/link';

interface OfferProduct {
	_id: string;
	productName: string;
	slug: string;
	price: number;
	imageUrl: string;
	isParent?: boolean;
	variantMinPrice?: number;
	variantMaxPrice?: number;
	variantCount?: number;
}

interface ActiveOffer {
	_id: string;
	offerName: string;
	discountPercentage: number;
	offerstartDate: string;
	offerendDate: string;
	targetType: 'product' | 'category' | 'subcategory';
	targetName: string;
	products: OfferProduct[];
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
	if (offer.targetType === 'product' && offer.products[0]?.slug) {
		return `/products/${offer.products[0].slug}`;
	}
	return '/categorized';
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
					const img =
						offer.products[0]?.imageUrl || null;
					const product = offer.products[0];
					const showFrom = product?.isParent && product.variantMinPrice != null;
					const hasRange =
						product?.isParent &&
						product.variantMinPrice != null &&
						product.variantMaxPrice != null &&
						product.variantMinPrice !== product.variantMaxPrice;

					const displayPrice = showFrom ? product.variantMinPrice! : product?.price || 0;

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
									{offer.targetType === 'product'
										? `For: ${offer.targetName}`
										: `Category: ${offer.targetName}`}
								</p>

								{product && (
									<div className="mt-1">
										{hasRange ? (
											<p className="text-emerald-400 font-semibold">
												${discountPrice(product.variantMinPrice!, offer.discountPercentage)} – ${discountPrice(product.variantMaxPrice!, offer.discountPercentage)}
											</p>
										) : (
											<p className="text-emerald-400 font-semibold">
												{showFrom ? 'From ' : ''}${discountPrice(displayPrice, offer.discountPercentage)}
											</p>
										)}
										<p className="text-white/40 text-xs line-through">
											{hasRange
												? `$${formatPrice(product.variantMinPrice!)} – $${formatPrice(product.variantMaxPrice!)}`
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
