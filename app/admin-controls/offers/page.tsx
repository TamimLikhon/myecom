'use client';
import { apiFetch } from '@/lib/api';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Offer {
	_id: string;
	offerName: string;
	discountPercentage: number;
	offerstartDate: string;
	offerendDate: string;
	categoryId?: { _id: string; name: string };
	subcategoryId?: { _id: string; name: string };
	productId?: { _id: string; productName: string };
}

export default function Offers() {
	const router = useRouter();
	const [offers, setOffers] = useState<Offer[]>([]);
	const [loading, setLoading] = useState(true);
	const { status } = useSession();

	useEffect(() => {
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
		fetchData();
	}, []);

	if (loading || status === 'loading') {
		return <Loader />;
	}
	return (
		<div>
			<div className='flex flex-wrap items-center justify-between pl-7 pr-5 py-4'>
				<h2 className='font-bold text-lg'>All Offers</h2>
				<div className='flex justify-between flex-wrap'>
					<button
						className='bg-primary h-12 w-28 rounded-md'
						onClick={() => router.push('/admin-controls/offers/add-new')}>
						Add
					</button>
				</div>
			</div>
			{offers.length < 1 ? (
				<MsgShower msg={'No offers available!'} />
			) : (
				<div className='flex px-6 py-2 gap-5 flex-wrap w-full justify-center md:justify-stretch'>
					{offers?.map((offer) => {
						return (
							<div
								key={offer._id}
								className='card md:w-96 w-full bg-slate-800 shadow-xl'>
								<div className='card-body'>
									<h2 className='card-title'>{offer.offerName}</h2>
									<div className='flex flex-wrap gap-2'>
										{offer.categoryId && (
											<span className='badge badge-primary'>
												Category: {offer.categoryId.name}
											</span>
										)}
										{offer.subcategoryId && (
											<span className='badge badge-secondary'>
												Subcategory: {offer.subcategoryId.name}
											</span>
										)}
										{offer.productId && (
											<span className='badge badge-accent'>
												Product: {offer.productId.productName}
											</span>
										)}
									</div>
									<p className='font-bold text-lg text-success'>
										{offer.discountPercentage}% OFF
									</p>
									<p className='text-sm text-gray-400'>
										From: {new Date(offer.offerstartDate).toLocaleDateString()}
									</p>
									<p className='text-sm text-gray-400'>
										To: {new Date(offer.offerendDate).toLocaleDateString()}
									</p>
									<div className='card-actions justify-end'>
										<button
											className='btn btn-primary'
											onClick={() =>
												router.push(`/admin-controls/offers/update/${offer._id}`)
											}>
											Edit
										</button>
										<button
											className='btn btn-error'
											onClick={() =>
												router.push(`/admin-controls/offers/delete/${offer._id}`)
											}>
											Delete
										</button>
									</div>
								</div>
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
