'use client';

import {
	fetchCategoryAction,
	updateCategoryAction,
} from '@/actions/categoryActions';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

interface CategoryFormData {
	name: string;
	description: string;
}

export default function UpdateCategory() {
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLParagraphElement>(null);
	const failedRef = useRef<HTMLParagraphElement>(null);
	const [selectedFile, setSelectedFile] = useState<string | null>(null);
	const [categoryData, setCategoryData] = useState<CategoryFormData>({
		name: '',
		description: '',
	});
	const router = useRouter();
	const params = useParams<{ categoryId: string }>();
	const categoryId = params.categoryId;
	useEffect(() => {
		const fetchData = async () => {
			try {
				const fetchedCategoryData = await fetchCategoryAction(
					categoryId
				);
				setCategoryData({
					name: fetchedCategoryData?.name ?? '',
					description: fetchedCategoryData?.description ?? '',
				});
			} catch (error) {
				if (failedRef.current) {
					failedRef.current.textContent = 'Error fetching Data';
				}
			}
		};

		if (categoryId) {
			fetchData();
		}
	}, [categoryId]);
	return (
		<div className='grid place-items-center min-h-screen'>
			<form
				ref={formRef}
				action={async (formData) => {
					if (successRef.current) successRef.current.textContent = '';
					if (failedRef.current) failedRef.current.textContent = '';
					formData.append('categoryId', categoryId);

					const data = await updateCategoryAction(formData);

					if (data?.success) {
						formRef.current?.reset();
						setSelectedFile(null);
						if (successRef.current) {
							successRef.current.textContent = 'Updated successfully!';
						}
						router.replace('/admin-controls');
					} else {
						if (failedRef.current) failedRef.current.textContent = data?.error ?? '';
					}
				}}
				className='w-[90%] sm:w-145 shadow-xl p-8 rounded-md flex flex-col gap-3 bg-base-100'>
				<h2 className='text-white font-bold text-2xl mb-4 self-center'>
					Update Category
				</h2>

				<Input
					typeAttr={'text'}
					nameAttr={'name'}
					placeholderAttr={'Category Name'}
					requiredAttr={true}
					classAttr={'w-full'}
					value={categoryData.name}
					onChange={(e) => {
						setCategoryData({
							...categoryData,
							name: e.target.value,
						});
					}}
				/>
				<Textarea
					nameAttr={'description'}
					placeholderAttr={'Description'}
					requiredAttr={true}
					classAttr={'w-full resize-none'}
					value={categoryData.description}
					onChange={(e) => {
						setCategoryData({
							...categoryData,
							description: e.target.value,
						});
					}}
				/>

				<FileInput
					nameAttr={'imageUrl'}
					setSelectedFile={setSelectedFile}
					selectedFile={selectedFile}
					requiredAttr={false}
				/>
				<div className='self-center mt-4'>
					<SubmitButton />
				</div>
				<p
					ref={successRef}
					className='text-green-600 text-center font-bold text-lg'></p>
				<p
					ref={failedRef}
					className='text-red-600 text-center font-bold text-lg'></p>
			</form>
		</div>
	);
}
