import RecentProducts from '@/components/RecentProducts';

export const dynamic = 'force-dynamic';

const fetchTrending = async () => {
	try {
		const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trending`, {
			cache: 'no-store',
		});
		if (!res.ok) return [];
		const data = await res.json();
		return data.data ?? [];
	} catch {
		return [];
	}
};

export default async function TrendingProductsPage() {
	const products = await fetchTrending();

	return (
		<main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
			<div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
				<div>
					<p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
						Popular right now
					</p>
					<h2 className="mt-2 text-3xl font-bold text-white">
						Trending Products
					</h2>
				</div>
			</div>
			<RecentProducts products={products} />
		</main>
	);
}
