'use client';

import {
	fetchSubcategoryAction,
	updateSubcategoryAction,
} from '@/actions/subcategoryActions';
import { fetchAllCategoryAction } from '@/actions/categoryActions';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

interface Category {
	_id: string;
	name: string;
}

interface SubcategoryFormData {
	categoryId: string;
	name: string;
	description: string;
}

export default function UpdateSubcategory() {
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLParagraphElement>(null);
	const failedRef = useRef<HTMLParagraphElement>(null);
	const [selectedFile, setSelectedFile] = useState<string | null>(null);
	const [categories, setCategories] = useState<Category[]>([]);
	const [subcategoryData, setSubcategoryData] = useState<SubcategoryFormData>({
		categoryId: '',
		name: '',
		description: '',
	});
	const router = useRouter();
	const params = useParams<{ subcategoryId: string }>();
	const subcategoryId = params.subcategoryId;

	useEffect(() => {
		const fetchData = async () => {
			try {
				const [fetchedSubcategory, fetchedCategories] = await Promise.all([
					fetchSubcategoryAction(subcategoryId),
					fetchAllCategoryAction(),
				]);
				setCategories(fetchedCategories);
				setSubcategoryData({
					categoryId: fetchedSubcategory?.categoryId?._id ?? fetchedSubcategory?.categoryId ?? '',
					name: fetchedSubcategory?.name ?? '',
					description: fetchedSubcategory?.description ?? '',
				});
			} catch (error) {
				if (failedRef.current) {
					failedRef.current.textContent = 'Error fetching Data';
				}
			}
		};

		if (subcategoryId) {
			fetchData();
		}
	}, [subcategoryId]);

	return (
		<div className='grid place-items-center min-h-screen'>
			<form
				ref={formRef}
				action={async (formData) => {
					if (successRef.current) successRef.current.textContent = '';
					if (failedRef.current) failedRef.current.textContent = '';
					formData.append('subcategoryId', subcategoryId);

					const data = await updateSubcategoryAction(formData);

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
					Update Subcategory
				</h2>

				<div>
					<label className='label px-0!'>
						<span className='label-text'>Parent Category</span>
					</label>
					<select
						name='categoryId'
						required
						className='select select-bordered w-full'
						value={subcategoryData.categoryId}
						onChange={(e) => {
							setSubcategoryData({
								...subcategoryData,
								categoryId: e.target.value,
							});
						}}>
						{categories.map((cat) => (
							<option key={cat._id} value={cat._id}>
								{cat.name}
							</option>
						))}
					</select>
				</div>

				<Input
					typeAttr={'text'}
					nameAttr={'name'}
					placeholderAttr={'Subcategory Name'}
					requiredAttr={true}
					classAttr={'w-full'}
					value={subcategoryData.name}
					onChange={(e) => {
						setSubcategoryData({
							...subcategoryData,
							name: e.target.value,
						});
					}}
				/>
				<Textarea
					nameAttr={'description'}
					placeholderAttr={'Description'}
					requiredAttr={true}
					classAttr={'w-full resize-none'}
					value={subcategoryData.description}
					onChange={(e) => {
						setSubcategoryData({
							...subcategoryData,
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
