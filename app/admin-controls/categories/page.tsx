'use client';
import { apiFetch } from '@/lib/api';
import CategoryCard from '@/components/CategoryCard';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FiPlus, FiGrid } from 'react-icons/fi';
import { MdCategory } from 'react-icons/md';

interface Category {
	_id: string;
	name: string;
	imageUrl: string;
	description: string;
}

export default function Categories() {
	const router = useRouter();
	const [categories, setCategories] = useState<Category[]>([]);
	const [loading, setLoading] = useState(true);
	const { status, data: session } = useSession();

	useEffect(() => {
		const fetchCategories = async () => {
			setLoading(true);
			try {
				const result = await apiFetch<Category[]>('/api/categories/all-categories');
				if (result.success && result.data) {
					setCategories(result.data);
				}
				setLoading(false);
			} catch (error) {
				console.log(error);
			}
		};

		fetchCategories();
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
							<MdCategory className="text-blue-600 w-6 h-6" />
						</div>
						<div>
							<h1 className="text-2xl font-bold text-gray-900">Categories</h1>
							<p className="text-sm text-gray-500 mt-0.5">
								{categories.length} {categories.length === 1 ? 'category' : 'categories'}
							</p>
						</div>
					</div>
					<button
						className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm"
						onClick={() => router.push('/admin-controls/categories/add-new')}>
						<FiPlus className="w-4 h-4" />
						Add Category
					</button>
				</div>

				{/* Content */}
				{categories.length < 1 ? (
					<div className="flex flex-col items-center justify-center py-24 gap-4">
						<div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100">
							<FiGrid className="w-9 h-9 text-gray-300" />
						</div>
						<p className="text-gray-500 font-medium">No categories yet</p>
						<button
							className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
							onClick={() => router.push('/admin-controls/categories/add-new')}>
							<FiPlus className="w-4 h-4" /> Add your first category
						</button>
					</div>
				) : (
					<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
						{categories.map((item) => (
							<CategoryCard category={item} key={item._id} />
						))}
					</div>
				)}
			</div>
		</div>
	);
}
