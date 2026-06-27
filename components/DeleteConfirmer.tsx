import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Loader from './Loader';

interface Props {
	ModelType: any,
	deleteAction : any
}

export default function DeleteConfirmer({ ModelType, deleteAction }: Props) {
	const [loading, setLoading] = useState(false);
	const router = useRouter();
	return (
		<div className='w-full flex items-center justify-center'>
			<div className='w-full bg-base-100 h-56 mx-6 rounded-lg flex flex-col justify-evenly items-center shadow-xl'>
				<h2 className='font-bold my-4 text-red-400'>
					Sure about deleting this {ModelType}?
				</h2>
				<button
					onClick={async () => {
						setLoading(true);
						await deleteAction();
						router.replace('/admin-controls');
					}}
					className='border-2 px-4 py-2 font-bold rounded-md border-red-900 hover:bg-red-900'>
					Yes
				</button>
				{loading && <Loader />}
			</div>
		</div>
	);
}
