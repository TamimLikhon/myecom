import Loader from '@/components/Loader';

export default function OffersLoading() {
	return (
		<div className="max-w-7xl mx-auto px-5 py-20">
			<h1 className="text-3xl font-bold mb-4">Offers</h1>
			<Loader />
		</div>
	);
}
