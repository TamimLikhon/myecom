'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface Products {
	_id: string;
	title?: string;
	productName?: string;
	price: number;
	description?: string;
	shortDescription?: string;
	category?: string | { _id: string; name: string };
	imageUrl?: string | string[];
}

interface Props {
	products: Products;
}

export default function ProductsCard({ products }: Props) {
	const router = useRouter();
	const name = products.productName || products.title || '';
	const desc = products.shortDescription || products.description || '';
	const imageSrc = Array.isArray(products.imageUrl) ? products.imageUrl[0] : products.imageUrl;
	const catName = typeof products.category === 'object' ? products.category?.name : products.category;

	return (
		<div className='card md:w-96 w-full bg-slate-800 shadow-xl'>
			{imageSrc && (
				<figure>
					<Image
						width={600}
						height={600}
						src={imageSrc}
						alt={name}
						className='object-cover h-48 w-full'
					/>
				</figure>
			)}

			<div className='card-body'>
				<h2 className='card-title'>{name}</h2>
				{catName && <p className='text-sm text-emerald-400'>{catName}</p>}
				{desc && <p>{desc}</p>}
				<p className='font-bold'>${products.price}</p>

				<div className='card-actions justify-end'>
					<button
						className='btn btn-primary'
						onClick={() => router.push(`/admin-controls/inventory`)}>
						Manage
					</button>
				</div>
			</div>
		</div>
	);
}
