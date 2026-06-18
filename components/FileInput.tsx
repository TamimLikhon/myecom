'use client';

import { MdCloudUpload } from 'react-icons/md';
import { ChangeEvent, RefObject } from 'react';

interface Props {
	nameAttr: string;
	requiredAttr: boolean;
	selectedFile: string | null;
	setSelectedFile: (preview: string | null) => void;
	onFileSelect?: (file: File | null) => void;
	fileRef?: RefObject<HTMLInputElement | null>;
}

export default function FileInput({
	nameAttr,
	requiredAttr = false,
	selectedFile,
	setSelectedFile,
	onFileSelect,
	fileRef,
}: Props) {
	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		if (file) {
			if (file.type.startsWith('image/')) {
				const reader = new FileReader();
				reader.onload = function (e) {
					setSelectedFile(e.target?.result?.toString() ?? null);
				};
				reader.readAsDataURL(file);
				onFileSelect?.(file);
			} else {
				alert('Please select a valid image');
			}
		} else {
			setSelectedFile(null);
			onFileSelect?.(null);
		}
	};

	return (
		<div>
			<label
				htmlFor={nameAttr}
				className='flex flex-col items-center justify-center w-full h-48 border-2 border-gray-700 border-dashed rounded-lg cursor-pointer bg-slate-700'>
				{selectedFile ? (
					<div>
						<img
							src={selectedFile}
							alt={'preview'}
							className='w-48 rounded-lg shadow-sm shadow-black'
						/>
					</div>
				) : (
					<div className='flex flex-col items-center justify-center pt-5 pb-6'>
						<MdCloudUpload className='w-12 h-12' />
						<p className='mb-2 text-sm text-gray-500'>
							<span className='font-semibold'>Click to Upload</span>
						</p>
					</div>
				)}
				<input
					type='file'
					id={nameAttr}
					className='sr-only'
					required={requiredAttr}
					accept='image/png, image/jpeg'
					name={nameAttr}
					ref={fileRef}
					onChange={handleFileChange}
				/>
			</label>
		</div>
	);
}
