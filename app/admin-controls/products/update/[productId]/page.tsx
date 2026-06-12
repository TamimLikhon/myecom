'use client';

import { fetchAllCategoryAction } from '@/actions/categoryActions';
import { fetchProductAction, updateProductAction } from '@/actions/productsAction';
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

interface ProductData {
	title: string;
	description: string;
	price: number;
	imageUrl: string[];
	category: string;
}

export default function UpdateProduct() {
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLParagraphElement>(null);
	const failedRef = useRef<HTMLParagraphElement>(null);
	const [categories, setCategories] = useState<Category[]>([]);
	const [selectedFile, setSelectedFile] = useState<string | null>(null);
	const params = useParams<{ productId: string }>();
	const productId = params.productId;
	const router = useRouter();
	const [productData, setProductData] = useState<ProductData>({
		title: '',
		description: '',
		price: 0,
		imageUrl: [],
		category: '',
	});

	useEffect(() => {
		const fetchProduct = async () => {
			try {
				const result = await fetchProductAction(productId);
				if (result) {
					setProductData({
						title: result.title ?? '',
						description: result.description ?? '',
						price: result.price ?? 0,
						imageUrl: result.imageUrl ?? [],
						category: result.category ?? '',
					});
				} else {
					if (failedRef.current) failedRef.current.textContent = 'Product not found';
				}
			} catch (error) {
				if (failedRef.current) failedRef.current.textContent = 'Error fetching product';
			}
		};
		if (productId) fetchProduct();
	}, [productId]);

	useEffect(() => {
		const fetchCategories = async () => {
			try {
				const data = await fetchAllCategoryAction();
				if (data) setCategories(data);
			} catch (error) {
				console.log(error);
			}
		};
		fetchCategories();
	}, []);

	return (
		<div className='grid place-items-center min-h-screen py-24'>
			<form
				ref={formRef}
				action={async (formData) => {
					if (successRef.current) successRef.current.textContent = '';
					if (failedRef.current) failedRef.current.textContent = '';

					formData.append('productId', productId);

					const data = await updateProductAction(formData);
					if (data?.success) {
						formRef.current?.reset();
						setSelectedFile(null);
						if (successRef.current) successRef.current.textContent = 'Updated!';
						router.replace('/admin-controls');
					} else {
						if (failedRef.current) failedRef.current.textContent = data?.error ?? '';
					}
				}}
				className='w-[90%] sm:w-145 shadow-xl p-8 rounded-md flex flex-col gap-3 bg-base-100'>
				<h2 className='text-white font-bold text-2xl mb-4 self-center'>
					Update Product
				</h2>

				<Input
					typeAttr={'text'}
					nameAttr={'title'}
					placeholderAttr={'Enter the Product title'}
					requiredAttr={true}
					classAttr={'w-full'}
					value={productData.title}
					onChange={(e) => setProductData({ ...productData, title: e.target.value })}
				/>
				<Textarea
					nameAttr={'description'}
					placeholderAttr={'Description'}
					requiredAttr={true}
					classAttr={'w-full resize-none'}
					value={productData.description}
					onChange={(e) =>
						setProductData({ ...productData, description: e.target.value })
					}
				/>
				<Input
					typeAttr={'number'}
					nameAttr={'price'}
					placeholderAttr={'Enter the Product price'}
					requiredAttr={true}
					classAttr={'w-full'}
					value={productData.price}
					onChange={(e) =>
						setProductData({ ...productData, price: Number(e.target.value) })
					}
				/>

				<p>Select Category:</p>
				<div className='flex w-full gap-4 flex-wrap'>
					{categories?.map((item) => (
						<div
							key={item?._id}
							className='flex items-center justify-center gap-2'>
							<input
								type='radio'
								checked={productData.category === item?._id}
								className='radio radio-primary'
								name='categories'
								value={item?._id}
								id={item?._id}
								onChange={() =>
									setProductData({ ...productData, category: item._id })
								}
							/>
							<span>{item?.name}</span>
						</div>
					))}
				</div>

				{productData.imageUrl.length > 0 && (
					<div>
						<p className='text-sm mb-1'>Current images:</p>
						<div className='flex gap-2 flex-wrap'>
							{productData.imageUrl.map((url, i) => (
								<img key={i} src={url} alt='' className='w-24 h-24 object-cover rounded' />
							))}
						</div>
					</div>
				)}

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
