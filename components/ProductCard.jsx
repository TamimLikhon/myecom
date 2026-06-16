'use client';

import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

export default function ProductCard({ products }) {
	const router = useRouter();
	const pathname = usePathname();
	const name = products.productName || products.name;
	const imageUrl = products.imageUrl || products.thumbnailURL;
	const description = products.shortDescription || products.description || products.name;
	const slug = products.slug || name?.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

	return (
		<div
			onClick={() => router.push(`/products/${slug}`)}
			className='card hover:cursor-pointer md:w-96 sm:max-w-96 w-full bg-slate-800 shadow-xl rounded-lg overflow-hidden'>
			{imageUrl && (
				<figure>
					<Image
						src={imageUrl}
						alt={name}
						width={600}
						height={400}
						className='object-cover h-48 w-full'
					/>
				</figure>
			)}

			<div className='card-body bg-slate-900 text-gray-100 p-5'>
				<h2 className='card-title text-lg font-bold hover:text-indigo-400 transition'>
					{name}
				</h2>

				{description && (
					<p className='mt-2 text-sm text-gray-300'>{description}</p>
				)}

				<div className='mt-3 text-xs text-gray-400'>
					{products?.viewsCount} views
				</div>

				{pathname.includes('/admin-controls') && (
					<div className='card-actions justify-end mt-4'>
						<button
							className='btn btn-primary btn-sm'
							onClick={(e) => {
								e.stopPropagation();
								router.push(`/admin-controls/products/update/${products?._id}`);
							}}>
							Edit
						</button>
						<button
							className='btn btn-error btn-sm'
							onClick={(e) => {
								e.stopPropagation();
								router.push(`/admin-controls/products/delete/${products?._id}`);
							}}>
							Delete
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
