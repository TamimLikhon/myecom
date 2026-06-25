'use client';
import { apiFetch } from '@/lib/api';
import Loader from '@/components/Loader';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { FiPlus, FiEdit2, FiTrash2, FiGrid } from 'react-icons/fi';
import { MdSubdirectoryArrowRight } from 'react-icons/md';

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
	const { status } = useSession();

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
		<div className="min-h-screen bg-white">
			<div className="max-w-6xl mx-auto px-6 py-10">
				{/* Page Header */}
				<div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
					<div className="flex items-center gap-4">
						<div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50">
							<MdSubdirectoryArrowRight className="text-blue-600 w-6 h-6" />
						</div>
						<div>
							<h1 className="text-2xl font-bold text-gray-900">Subcategories</h1>
							<p className="text-sm text-gray-500 mt-0.5">
								{subcategories.length} {subcategories.length === 1 ? 'subcategory' : 'subcategories'}
							</p>
						</div>
					</div>
					<button
						className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm"
						onClick={() => router.push('/admin-controls/subcategories/add-new')}>
						<FiPlus className="w-4 h-4" />
						Add Subcategory
					</button>
				</div>

				{/* Content */}
				{subcategories.length < 1 ? (
					<div className="flex flex-col items-center justify-center py-24 gap-4">
						<div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100">
							<FiGrid className="w-9 h-9 text-gray-300" />
						</div>
						<p className="text-gray-500 font-medium">No subcategories yet</p>
						<button
							className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
							onClick={() => router.push('/admin-controls/subcategories/add-new')}>
							<FiPlus className="w-4 h-4" /> Add your first subcategory
						</button>
					</div>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
						{subcategories.map((item) => (
							<div
								key={item._id}
								className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
								{/* Image */}
								{item.imageUrl ? (
									<div className="relative w-full h-44 bg-gray-50">
										<Image fill src={item.imageUrl} alt={item.name} className="object-cover" />
									</div>
								) : (
									<div className="w-full h-44 bg-gray-50 flex items-center justify-center">
										<MdSubdirectoryArrowRight className="w-12 h-12 text-gray-300" />
									</div>
								)}

								{/* Body */}
								<div className="p-4 flex flex-col flex-1 gap-2">
									<div className="flex items-start justify-between gap-2">
										<h2 className="text-gray-900 font-semibold text-base leading-tight">{item.name}</h2>
										{item.categoryId && (
											<span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
												{item.categoryId.name}
											</span>
										)}
									</div>
									{item.description && (
										<p className="text-gray-500 text-sm leading-relaxed line-clamp-2">{item.description}</p>
									)}
									<div className="flex gap-2 mt-auto pt-3 border-t border-gray-100">
										<button
											className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors"
											onClick={() => router.push(`/admin-controls/subcategories/update/${item._id}`)}>
											<FiEdit2 className="w-3.5 h-3.5" /> Edit
										</button>
										<button
											className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-red-500 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors"
											onClick={() => router.push(`/admin-controls/subcategories/delete/${item._id}`)}>
											<FiTrash2 className="w-3.5 h-3.5" /> Delete
										</button>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	);
}
