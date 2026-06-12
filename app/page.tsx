import RecentProducts from '@/components/RecentProducts';
import Image from 'next/image';
import Link from 'next/link';

const fetchProducts = async () => {
	const res = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/api/allProducts?page=1`,
		{
			next: { revalidate: 3600 },
		}
	);
	if (!res.ok) return null;
	const data = await res.json();
	return data.products;
};

export default async function Home() {
	const products = await fetchProducts();
	return (
		<main className='min-h-screen bg-[#f6f7f4] text-slate-950'>
			<section className='relative overflow-hidden bg-[#f6f7f4]'>
				<div className='mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[1fr_0.9fr] lg:py-16'>
					<div className='max-w-2xl'>
						<p className='mb-4 inline-flex rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-sm'>
							New season essentials
						</p>
						<h1 className='text-4xl font-bold leading-tight text-slate-950 sm:text-5xl lg:text-6xl'>
							Shop better finds for everyday living
						</h1>
						<p className='mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg'>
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
								className='btn border-slate-300 bg-white px-7 text-slate-900 hover:border-amber-400 hover:bg-amber-50'>
								View Offers
							</Link>
						</div>
						<div className='mt-10 grid max-w-xl grid-cols-3 gap-3 text-sm'>
							<div className='border-l-2 border-emerald-500 pl-4'>
								<p className='font-bold text-slate-950'>Fresh</p>
								<p className='text-slate-600'>New arrivals</p>
							</div>
							<div className='border-l-2 border-amber-500 pl-4'>
								<p className='font-bold text-slate-950'>Value</p>
								<p className='text-slate-600'>Smart deals</p>
							</div>
							<div className='border-l-2 border-rose-500 pl-4'>
								<p className='font-bold text-slate-950'>Secure</p>
								<p className='text-slate-600'>Easy account</p>
							</div>
						</div>
					</div>

					<div className='relative min-h-[420px] overflow-hidden rounded-lg bg-slate-900 shadow-2xl'>
						<Image
							src='/home.jpg'
							alt='Curated ecommerce products'
							fill
							priority
							className='object-cover'
						/>
						<div className='absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-transparent' />
						<div className='absolute bottom-0 left-0 right-0 p-6 text-white'>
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

			<section className='border-y border-slate-200 bg-white'>
				<div className='mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 py-6 sm:grid-cols-3 sm:px-8'>
					<Link
						href='/products/trending'
						className='flex items-center justify-between rounded-md border border-slate-200 px-5 py-4 transition hover:border-emerald-500 hover:bg-emerald-50'>
						<span className='font-semibold'>Trending Products</span>
						<span className='text-emerald-700'>Explore</span>
					</Link>
					<Link
						href='/products/offers'
						className='flex items-center justify-between rounded-md border border-slate-200 px-5 py-4 transition hover:border-amber-500 hover:bg-amber-50'>
						<span className='font-semibold'>Today&apos;s Offers</span>
						<span className='text-amber-700'>Save</span>
					</Link>
					<Link
						href='/categorized'
						className='flex items-center justify-between rounded-md border border-slate-200 px-5 py-4 transition hover:border-rose-500 hover:bg-rose-50'>
						<span className='font-semibold'>Browse Categories</span>
						<span className='text-rose-700'>Shop</span>
					</Link>
				</div>
			</section>

			<section className='mx-auto max-w-7xl px-5 py-10 sm:px-8'>
				<div className='mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end'>
					<div>
						<p className='text-sm font-semibold uppercase tracking-wider text-emerald-700'>
							Latest collection
						</p>
						<h2 className='mt-2 text-3xl font-bold text-slate-950'>
							Recently Added
						</h2>
					</div>
					<Link
						href='/categorized'
						className='font-semibold text-emerald-700 hover:text-emerald-900'>
						View all
					</Link>
				</div>
				<RecentProducts products={products} />
			</section>
		</main>
	);
}
