import RecentProducts from '@/components/RecentProducts';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

const fetchProducts = async () => {
	try {
		const res = await fetch(
			`${process.env.NEXT_PUBLIC_API_URL}/api/inventory?page=1`,
			{
				cache: 'no-store',
			}
		);
		if (!res.ok) return [];
		const data = await res.json();
		return data.products ?? [];
	} catch {
		return [];
	}
};

export default async function Home() {
	const products = await fetchProducts();
	return (
		<main className='relative min-h-screen text-white'>
			<section className='relative'>
				<div className='mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:py-16'>
					<div className='max-w-2xl'>
						<p className='mb-4 inline-flex rounded-full border border-emerald-400/30 bg-white/10 backdrop-blur px-4 py-2 text-sm font-semibold text-emerald-300'>
							New season essentials
						</p>
						<h1 className='text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl'>
							Shop better finds for everyday living
						</h1>
						<p className='mt-5 max-w-xl text-base leading-7 text-white/70 sm:text-lg'>
							Discover quality products, fresh arrivals, and deals selected for
							home, style, tech, and daily essentials.
						</p>
						<div className='mt-8 flex flex-wrap gap-3'>
							<Link
								href='/categorized'
								className='btn border-0 bg-emerald-600 px-7 text-white hover:bg-emerald-700'>
								Shop Categories
							</Link>
							<Link
								href='/products/offers'
								className='btn border-white/20 bg-white/10 px-7 text-white hover:bg-white/20'>
								View Offers
							</Link>
						</div>
						<div className='mt-10 grid max-w-xl grid-cols-3 gap-3 text-sm'>
							<div className='border-l-2 border-emerald-500 pl-4'>
								<p className='font-bold'>Fresh</p>
								<p className='text-white/60'>New arrivals</p>
							</div>
							<div className='border-l-2 border-amber-500 pl-4'>
								<p className='font-bold'>Value</p>
								<p className='text-white/60'>Smart deals</p>
							</div>
							<div className='border-l-2 border-rose-500 pl-4'>
								<p className='font-bold'>Secure</p>
								<p className='text-white/60'>Easy account</p>
							</div>
						</div>
					</div>

					<div className='relative min-h-105 overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10'>
						<div className='absolute inset-0 bg-black/40' />
						<div className='absolute bottom-0 left-0 right-0 p-6'>
							<p className='text-sm font-semibold uppercase tracking-wider text-amber-200'>
								Trending now
							</p>
							<p className='mt-2 max-w-sm text-2xl font-bold'>
								Everyday products with polished style and practical prices.
							</p>
						</div>
					</div>
				</div>
			</section>

			<section className='relative backdrop-blur'>
				<div className='mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 py-6 sm:grid-cols-3 sm:px-8'>
					<Link
						href='/products/trending'
						className='flex items-center justify-between rounded-md border border-white/10 px-5 py-4 transition hover:border-emerald-500 hover:bg-emerald-500/10'>
						<span className='font-semibold'>Trending Products</span>
						<span className='text-emerald-400'>Explore</span>
					</Link>
					<Link
						href='/products/offers'
						className='flex items-center justify-between rounded-md border border-white/10 px-5 py-4 transition hover:border-amber-500 hover:bg-amber-500/10'>
						<span className='font-semibold'>Today&apos;s Offers</span>
						<span className='text-amber-400'>Save</span>
					</Link>
					<Link
						href='/categorized'
						className='flex items-center justify-between rounded-md border border-white/10 px-5 py-4 transition hover:border-rose-500 hover:bg-rose-500/10'>
						<span className='font-semibold'>Browse Categories</span>
						<span className='text-rose-400'>Shop</span>
					</Link>
				</div>
			</section>

			<section className='relative mx-auto max-w-7xl px-5 py-10 sm:px-8'>
				<div className='mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end'>
					<div>
						<p className='text-sm font-semibold uppercase tracking-wider text-emerald-400'>
							Latest collection
						</p>
						<h2 className='mt-2 text-3xl font-bold'>
							Recently Added
						</h2>
					</div>
					<Link
						href='/categorized'
						className='font-semibold text-emerald-400 hover:text-emerald-300'>
						View all
					</Link>
				</div>
				<RecentProducts products={products} />
			</section>
		</main>
	);
}
