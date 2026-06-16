'use client';

import { createSubcategoryAction } from '@/actions/subcategoryActions';
import { fetchAllCategoryAction } from '@/actions/categoryActions';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useEffect, useRef, useState } from 'react';

interface Category {
	_id: string;
	name: string;
}

export default function CreateSubcategory() {
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLParagraphElement>(null);
	const failedRef = useRef<HTMLParagraphElement>(null);
	const [selectedFile, setSelectedFile] = useState<string | null>(null);
	const [categories, setCategories] = useState<Category[]>([]);

	useEffect(() => {
		fetchAllCategoryAction().then(setCategories).catch(console.error);
	}, []);

	return (
		<div className='grid place-items-center min-h-screen'>
			<form
				ref={formRef}
				action={async (formData) => {
					if (successRef.current) successRef.current.textContent = '';
					if (failedRef.current) failedRef.current.textContent = '';

					const data = await createSubcategoryAction(formData);
					if (data?.success) {
						formRef.current?.reset();
						setSelectedFile(null);
						if (successRef.current) successRef.current.textContent = 'Created!';
					} else {
						if (failedRef.current) failedRef.current.textContent = data?.error ?? '';
					}
				}}
				className='w-[90%] sm:w-145 shadow-xl p-8 rounded-md flex flex-col gap-3 bg-base-100'>
				<h2 className='text-white font-bold text-2xl mb-4 self-center'>
					Create Subcategory
				</h2>

				<div>
					<label className='label px-0!'>
						<span className='label-text'>Parent Category</span>
					</label>
					<select
						name='categoryId'
						required
						className='select select-bordered w-full'
						defaultValue=''>
						<option value='' disabled>
							Select a category
						</option>
						{categories.map((cat) => (
							<option key={cat._id} value={cat._id}>
								{cat.name}
							</option>
						))}
					</select>
				</div>

				<Input
					labelAttr='Name'
					typeAttr='text'
					nameAttr='name'
					placeholderAttr='Subcategory Name'
					classAttr='w-full'
					requiredAttr={true}
					errorAttr=''
				/>

				<Textarea
					labelAttr='textarea'
					nameAttr='description'
					classAttr='w-full resize-none'
					placeholderAttr='Description'
					requiredAttr={true}
					errorAttr=''
				/>

				<FileInput
					nameAttr={'imageUrl'}
					setSelectedFile={setSelectedFile}
					selectedFile={selectedFile}
					requiredAttr={true}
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
