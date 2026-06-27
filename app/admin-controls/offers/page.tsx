'use client';
import { apiFetch } from '@/lib/api';
import Loader from '@/components/Loader';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTag } from 'react-icons/fi';
import { MdLocalOffer } from 'react-icons/md';
import CreateOffer from '@/components/CreateOffer';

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
	const { status } = useSession();

	const fetchData = async () => {
		setLoading(true);
		try {
			const result = await apiFetch<Offer[]>('/api/offers/all-offers');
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
		fetchData();
	}, []);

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
							<div
								key={offer._id}
								className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
								{/* Discount Banner */}
								<div className="bg-green-50 border-b border-green-100 px-4 py-3 flex items-center justify-between">
									<span className="text-green-700 font-bold text-xl">{offer.discountPercentage}% OFF</span>
									<span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
										<FiTag className="w-3 h-3" /> Offer
									</span>
								</div>

								{/* Body */}
								<div className="p-4 flex flex-col flex-1 gap-3">
									<h2 className="text-gray-900 font-semibold text-base leading-snug">{offer.offerName}</h2>

									{/* Chips */}
									<div className="flex flex-wrap gap-1.5">
										{offer.categoryId && (
											<span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
												Category: {offer.categoryId.name}
											</span>
										)}
										{offer.subcategoryId && (
											<span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
												Sub: {offer.subcategoryId.name}
											</span>
										)}
										{offer.productId && (
											<span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100">
												Product: {offer.productId.name}
											</span>
										)}
									</div>

									{/* Dates */}
									<div className="flex items-center gap-1 text-gray-500 text-xs mt-auto">
										<span className="font-medium text-gray-700">{formatDate(offer.offerstartDate)}</span>
										<span>→</span>
										<span className="font-medium text-gray-700">{formatDate(offer.offerendDate)}</span>
									</div>

									{/* Actions */}
									<div className="flex gap-2 pt-3 border-t border-gray-100">
										<button
											className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors"
											onClick={() => router.push(`/admin-controls/offers/${offer._id}`)}>
											<FiEdit2 className="w-3.5 h-3.5" /> Edit
										</button>
										<button
											className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-red-500 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors"
											onClick={async () => {
												if (confirm('Are you sure you want to delete this offer?')) {
													try {
														const { apiFetch } = await import('@/lib/api');
														await apiFetch(`/api/offers/delete-offer/${offer._id}`, { method: 'DELETE' });
														window.location.reload();
													} catch (err) {
														console.error(err);
													}
												}
											}}>
											<FiTrash2 className="w-3.5 h-3.5" /> Delete
										</button>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
		</>
	);
}
