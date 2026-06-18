'use client';
import { apiFetch } from '@/lib/api';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';

interface Subcategory {
	_id: string;
	name: string;
	description: string;
	imageUrl: string;
	categoryId?: {
		_id: string;
		name: string;
	};
}

export default function Subcategories() {
	const router = useRouter();
	const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
	const [loading, setLoading] = useState(true);
	const { status, data: session } = useSession();

	useEffect(() => {
		const fetchData = async () => {
			setLoading(true);
			try {
				const result = await apiFetch<Subcategory[]>('/api/subcategories/all-subcategories');
				if (result.success && result.data) {
					setSubcategories(result.data);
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
				<h2 className='font-bold text-lg'>All Subcategories</h2>
				<div className='flex justify-between flex-wrap'>
					<button
						className='bg-primary h-12 w-28 rounded-md'
						onClick={() => router.push('/admin-controls/subcategories/add-new')}>
						Add
					</button>
				</div>
			</div>
			{subcategories.length < 1 ? (
				<MsgShower msg={'No subcategories available!'} />
			) : (
				<div className='flex px-6 py-2 gap-5 flex-wrap w-full justify-center md:justify-stretch'>
					{subcategories?.map((item) => {
						return (
							<div key={item._id} className='card md:w-96 w-full bg-slate-800 shadow-xl'>
								{item?.imageUrl && (
									<figure>
										<Image
											width={600}
											height={600}
											src={item?.imageUrl}
											alt={item?.name}
											className='object-cover h-48 w-full'
										/>
									</figure>
								)}
								<div className='card-body'>
									<h2 className='card-title'>{item?.name}</h2>
									{item?.categoryId && (
										<p className='text-sm text-gray-400'>Parent: {item.categoryId.name}</p>
									)}
									{item?.description && <p>{item?.description}</p>}
									<div className='card-actions justify-end'>
										<button
											className='btn btn-primary'
											onClick={() =>
												router.push(`/admin-controls/subcategories/update/${item._id}`)
											}>
											Edit
										</button>
										<button
											className='btn btn-error'
											onClick={() =>
												router.push(`/admin-controls/subcategories/delete/${item._id}`)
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
