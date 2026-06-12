'use client';

import { fetchAllCategoryAction } from '@/actions/categoryActions';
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
	categories: string;
}

export default function UpdateProduct() {
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLParagraphElement>(null);
	const failedRef = useRef<HTMLParagraphElement>(null);
	const [categories, setCategories] = useState<Category[]>([]);
	const params = useParams<{ newsId: string }>();
	const productId = params.newsId;
	const router = useRouter();
	const [productData, setProductData] = useState<ProductData>({
		title: '',
		description: '',
		price: 0,
		imageUrl: [],
		categories: '',
	});

	useEffect(() => {
		const fetchProductData = async () => {
			try {
				const response = await fetch(
					`${process.env.NEXT_PUBLIC_API_URL}/api/singleProduct?_id=${productId}`
				);
				const result = await response.json();
				const fetchedProductData = result?.data ?? result?.product ?? result;

				setProductData({
					title: fetchedProductData?.title ?? '',
					description: fetchedProductData?.description ?? '',
					price: fetchedProductData?.price ?? 0,
					imageUrl: fetchedProductData?.imageUrl ?? [],
					categories:
						fetchedProductData?.categories ?? fetchedProductData?.category ?? '',
				});
			} catch (error) {
				if (failedRef.current) {
					failedRef.current.textContent = 'Error fetching data';
				}
			}
		};

		if (productId) {
			fetchProductData();
		}
	}, [productId]);

	useEffect(() => {
		const fetchCategoryData = async () => {
			try {
				const fetchedCategoryData = await fetchAllCategoryAction();
				setCategories(fetchedCategoryData);
			} catch (error) {
				console.log(error);
			}
		};
		fetchCategoryData();
	}, []);

	return (
		<div className='grid place-items-center min-h-screen py-24'>
			<form
				ref={formRef}
				action={async (formData) => {
					if (successRef.current) successRef.current.textContent = '';
					if (failedRef.current) failedRef.current.textContent = '';

					const payload = {
						title: formData.get('title')?.toString() ?? '',
						description: formData.get('description')?.toString() ?? '',
						price: Number(formData.get('price') ?? 0),
						imageUrl: productData.imageUrl,
						categories: formData.get('categories')?.toString() ?? '',
						category: formData.get('categories')?.toString() ?? '',
					};

					const response = await fetch(
						`${process.env.NEXT_PUBLIC_API_URL}/api/updateProduct?_id=${productId}`,
						{
							method: 'PUT',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify(payload),
						}
					);
					const data = await response.json();

					if (response.ok && data?.success !== false) {
						formRef.current?.reset();
						if (successRef.current) successRef.current.textContent = 'Updated!';
						router.replace('/admin-controls');
					} else {
						if (failedRef.current) {
							failedRef.current.textContent =
								data?.message ?? data?.error ?? 'Update failed';
						}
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
					onChange={(e) =>
						setProductData({ ...productData, title: e.target.value })
					}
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
						setProductData({
							...productData,
							price: Number(e.target.value),
						})
					}
				/>
				<Textarea
					nameAttr={'imageUrl'}
					placeholderAttr={'Image URLs'}
					classAttr={'w-full resize-none'}
					value={productData.imageUrl.join('\n')}
					onChange={(e) =>
						setProductData({
							...productData,
							imageUrl: e.target.value
								.split(/\r?\n|,/)
								.map((url) => url.trim())
								.filter(Boolean),
						})
					}
				/>

				<p>Select Category:</p>
				<div className='flex w-full gap-4'>
					{categories?.map((item) => (
						<div
							key={item?._id}
							className='flex items-center justify-center gap-2'>
							<input
								type='radio'
								checked={productData.categories === item?._id}
								className='radio radio-primary'
								name='categories'
								value={item?._id}
								id={item?._id}
								onChange={() =>
									setProductData({ ...productData, categories: item._id })
								}
							/>
							<span>{item?.name}</span>
						</div>
					))}
				</div>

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
