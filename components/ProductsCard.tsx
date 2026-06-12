'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface Products {
	_id: string;
	title: string;
	price: number;
	Description: string;
	category: string;
	imageURL: string[];
}

interface Props {
	products: Products;
}

export default function ProductsCard({ products }: Props) {
	const router = useRouter();

	return (
		<div className='card md:w-96 w-full bg-slate-800 shadow-xl'>
			{products.imageURL && (
				<figure>
					<Image
						width={600}
						height={600}
						src={products.imageURL[0]}
						alt={products.title}
						className='object-cover h-48 w-full'
					/>
				</figure>
			)}

			<div className='card-body'>
				<h2 className='card-title'>{products.title}</h2>
				{products.Description && <p>{products.Description}</p>}

				<div className='card-actions justify-end'>
					<button
						className='btn btn-primary'
						onClick={() => router.push(`/admin-controls/products/update/${products._id}`)}>
						Edit
					</button>
					<button
						className='btn btn-error'
						onClick={() => router.push(`/admin-controls/products/delete/${products._id}`)}>
						Delete
					</button>
				</div>
			</div>
		</div>
	);
}
