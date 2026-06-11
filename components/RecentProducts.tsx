'use client';

import MsgShower from './MsgShower';
import ProductCard from './ProductCard';

	interface Product {
		_id: string;
		name: string;
		price: number;
		image: string;
	}

	interface Props {
		products : Product [];
	}

export default function RecentProducts({ products }: Props) {
	return (
		<div>
			<p className='py-6 underline italic text-center text-2xl'>
				Recently Added
			</p>
			<div className='flex px-6 pt-2 pb-6 gap-5 flex-wrap w-full justify-center'>
				{!products ? (
					<MsgShower msg={'No News Available!'} />
				) : (
					products.map((item) => {
						return <ProductCard key={item._id} products={item} />;
					})
				)}
			</div>
		</div>
	);
}
