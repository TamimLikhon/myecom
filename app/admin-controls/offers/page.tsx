'use client';
import { apiFetch } from '@/lib/api';
import Loader from '@/components/Loader';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FiPlus, FiTag } from 'react-icons/fi';
import { MdLocalOffer } from 'react-icons/md';
import CreateOffer from '@/components/CreateOffer';
import OfferCard from '@/components/OfferCard';

interface Offer {
	_id: string;
	offerName: string;
	discountPercentage: number;
	offerstartDate: string;
	offerendDate: string;
	categoryId?: { _id: string; name: string };
	subcategoryId?: { _id: string; name: string };
	productId?: { _id: string; name: string };
}

export default function Offers() {
	const router = useRouter();
	const [offers, setOffers] = useState<Offer[]>([]);
	const [loading, setLoading] = useState(true);
	const [isCreating, setIsCreating] = useState(false);
	const { status, data: session } = useSession();

	const fetchData = async () => {
		setLoading(true);
		try {
			const token = (session?.user as any)?.expressToken;
			const result = await apiFetch<Offer[]>('/api/offers/all-offers', { token });
			if (result.success && result.data) {
				setOffers(result.data);
			}
		} catch (error) {
			console.log(error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (status === 'authenticated') {
			fetchData();
		}
	}, [status, session]);

	if (loading || status === 'loading') {
		return <Loader />;
	}

	const formatDate = (d: string) =>
		new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

	return (
		<>
				{/* Page Header */}
				<div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
					<div className="flex items-center gap-4">
						<div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50">
							<MdLocalOffer className="text-blue-600 w-6 h-6" />
						</div>
						<div>
							<h1 className="text-2xl font-bold text-gray-900">Offers</h1>
							<p className="text-sm text-gray-500 mt-0.5">
								{offers.length} active {offers.length === 1 ? 'offer' : 'offers'}
							</p>
						</div>
					</div>
					<button
						className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm"
						onClick={() => setIsCreating(!isCreating)}>
						<FiPlus className="w-4 h-4" />
						{isCreating ? 'Close' : 'Add Offer'}
					</button>
				</div>

				{/* Content */}
				{isCreating ? (
					<div className="w-full bg-white rounded-xl shadow-sm border border-gray-100 p-6">
						<CreateOffer />
					</div>
				) : offers.length < 1 ? (
					<div className="flex flex-col items-center justify-center py-24 gap-4">
						<div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100">
							<FiTag className="w-9 h-9 text-gray-300" />
						</div>
						<p className="text-gray-500 font-medium">No offers yet</p>
						<button
							className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
							onClick={() => setIsCreating(true)}>
							<FiPlus className="w-4 h-4" /> Create your first offer
						</button>
					</div>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
						{offers.map((offer) => (
							<OfferCard key={offer._id} offer={offer} />
						))}
					</div>
				)}
		</>
	);
}
