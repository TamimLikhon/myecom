'use client';

import { useEffect, useState } from 'react';

interface CompareComponentProps {
	productId: string;
}

export default function CompareComponent({ productId }: CompareComponentProps) {
	const [inCompare, setInCompare] = useState(false);
	const [loading, setLoading] = useState(false);
	const [message, setMessage] = useState('');
	const [isFull, setIsFull] = useState(false);

	useEffect(() => {
		const checkCompareStatus = async () => {
			try {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/api/compare`,
					{ credentials: 'include' }
				);
				if (!res.ok) return;
				const data = await res.json();
				const compareDoc = data.data;
				const productIds = compareDoc?.productIds || [];
				const ids = Array.isArray(productIds)
					? productIds.map((p: { _id?: string }) => p._id || p)
					: [];
				setInCompare(ids.includes(productId));
				if (!ids.includes(productId) && ids.length >= 4) {
					setIsFull(true);
				}
			} catch {
				// not signed in or network error — ignore
			}
		};
		checkCompareStatus();
	}, [productId]);

	const handleToggleCompare = async () => {
		setLoading(true);
		setMessage('');

		try {
			if (inCompare) {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/api/compare/${productId}`,
					{
						method: 'DELETE',
						credentials: 'include',
					}
				);
				const data = await res.json();
				if (!res.ok) {
					setMessage(data.message || 'Failed to remove');
					return;
				}
				setInCompare(false);
				setIsFull(false);
				setMessage('Removed from compare');
			} else {
				const res = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/api/compare/add`,
					{
						method: 'POST',
						headers: { 'Content-Type': 'application/json' },
						body: JSON.stringify({ productId }),
						credentials: 'include',
					}
				);
				const data = await res.json();
				if (!res.ok) {
					setMessage(data.message || 'Failed to add');
					return;
				}
				setInCompare(true);
				setMessage('Added to compare');
			}
		} catch {
			setMessage('Something went wrong');
		} finally {
			setLoading(false);
		}
	};

	const isDisabled = loading || (isFull && !inCompare);

	return (
		<div className='flex items-center gap-3'>
			<button
				className={`btn ${inCompare ? 'btn-error btn-outline' : 'btn-secondary'}`}
				onClick={handleToggleCompare}
				disabled={isDisabled}>
				{loading
					? 'Working...'
					: inCompare
						? 'Remove from Compare'
						: 'Add to Compare'}
			</button>
			{message && (
				<span
					className={`text-sm ${inCompare ? 'text-error' : 'text-emerald-600'}`}>
					{message}
				</span>
			)}
		</div>
	);
}
