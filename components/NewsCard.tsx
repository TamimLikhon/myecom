'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface News {
	_id: string;
	title: string;
	shortDescription?: string;
	thumbnailURL?: string;
}

interface Props {
	news: News;
}

export default function NewsCard({ news }: Props) {
	const router = useRouter();

	return (
		<div className='card md:w-96 w-full bg-slate-800 shadow-xl'>
			{news.thumbnailURL && (
				<figure>
					<Image
						width={600}
						height={600}
						src={news.thumbnailURL}
						alt={news.title}
						className='object-cover h-48 w-full'
					/>
				</figure>
			)}

			<div className='card-body'>
				<h2 className='card-title'>{news.title}</h2>
				{news.shortDescription && <p>{news.shortDescription}</p>}

				<div className='card-actions justify-end'>
					<button
						className='btn btn-primary'
						onClick={() => router.push(`/admin-controls/news/update/${news._id}`)}>
						Edit
					</button>
					<button
						className='btn btn-error'
						onClick={() => router.push(`/admin-controls/news/delete/${news._id}`)}>
						Delete
					</button>
				</div>
			</div>
		</div>
	);
}
