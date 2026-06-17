'use client';

import { createOfferAction } from '@/actions/offerActions';
import { fetchAllCategoryAction } from '@/actions/categoryActions';
import { fetchSubcategoriesByCategoryAction } from '@/actions/subcategoryActions';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import { useEffect, useRef, useState } from 'react';

interface Category {
	_id: string;
	name: string;
}

interface Subcategory {
	_id: string;
	name: string;
}

interface InventoryItem {
	_id: string;
	productName: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || '';

export default function CreateOffer() {
	const formRef = useRef<HTMLFormElement>(null);
	const successRef = useRef<HTMLParagraphElement>(null);
	const failedRef = useRef<HTMLParagraphElement>(null);
	const [categories, setCategories] = useState<Category[]>([]);
	const [filteredSubcategories, setFilteredSubcategories] = useState<Subcategory[]>([]);
	const [filteredProducts, setFilteredProducts] = useState<InventoryItem[]>([]);
	const [selectedCategory, setSelectedCategory] = useState('');
	const [selectedSubcategory, setSelectedSubcategory] = useState('');
	const [loadingSubcategories, setLoadingSubcategories] = useState(false);
	const [loadingProducts, setLoadingProducts] = useState(false);

	useEffect(() => {
		fetchAllCategoryAction()
			.then(setCategories)
			.catch(() => setCategories([]));
	}, []);

	const handleCategoryChange = async (categoryId: string) => {
		setSelectedCategory(categoryId);
		setSelectedSubcategory('');
		setFilteredProducts([]);

		if (!categoryId) {
			setFilteredSubcategories([]);
			return;
		}

		setLoadingSubcategories(true);
		setLoadingProducts(true);

		try {
			const [subs, productRes] = await Promise.all([
				fetchSubcategoriesByCategoryAction(categoryId).catch(() => []),
				fetch(`${API_URL}/api/offers/category/${categoryId}/products`),
			]);
			setFilteredSubcategories(subs);

			if (productRes.ok) {
				const data = await productRes.json();
				setFilteredProducts(data.data || []);
			} else {
				setFilteredProducts([]);
			}
		} catch {
			setFilteredSubcategories([]);
			setFilteredProducts([]);
		} finally {
			setLoadingSubcategories(false);
			setLoadingProducts(false);
		}
	};

	const handleSubcategoryChange = async (subcategoryId: string) => {
		setSelectedSubcategory(subcategoryId);
		setFilteredProducts([]);

		if (subcategoryId) {
			setLoadingProducts(true);
			try {
				const res = await fetch(`${API_URL}/api/offers/subcategory/${subcategoryId}/products`);
				if (res.ok) {
					const data = await res.json();
					setFilteredProducts(data.data || []);
				} else {
					setFilteredProducts([]);
				}
			} catch {
				setFilteredProducts([]);
			} finally {
				setLoadingProducts(false);
			}
		} else if (selectedCategory) {
			setLoadingProducts(true);
			try {
				const res = await fetch(`${API_URL}/api/offers/category/${selectedCategory}/products`);
				if (res.ok) {
					const data = await res.json();
					setFilteredProducts(data.data || []);
				} else {
					setFilteredProducts([]);
				}
			} catch {
				setFilteredProducts([]);
			} finally {
				setLoadingProducts(false);
			}
		}
	};

	return (
		<div className='grid place-items-center min-h-screen'>
			<form
				ref={formRef}
				action={async (formData) => {
					if (successRef.current) successRef.current.textContent = '';
					if (failedRef.current) failedRef.current.textContent = '';

					const data = await createOfferAction(formData);
					if (data?.success) {
						formRef.current?.reset();
						setSelectedCategory('');
						setSelectedSubcategory('');
						setFilteredSubcategories([]);
						setFilteredProducts([]);
						if (successRef.current) successRef.current.textContent = 'Created!';
					} else {
						if (failedRef.current) failedRef.current.textContent = data?.error ?? '';
					}
				}}
				className='w-[90%] sm:w-145 shadow-xl p-8 rounded-md flex flex-col gap-3 bg-base-100'>
				<h2 className='text-white font-bold text-2xl mb-4 self-center'>
					Create Offer
				</h2>

				<Input
					labelAttr='Offer Name'
					typeAttr='text'
					nameAttr='offerName'
					placeholderAttr='Summer Sale 2026'
					classAttr='w-full'
					requiredAttr={true}
					errorAttr=''
				/>

				<Input
					labelAttr='Discount Percentage'
					typeAttr='number'
					nameAttr='discountPercentage'
					placeholderAttr='10'
					classAttr='w-full'
					requiredAttr={true}
					errorAttr=''
					min={0}
					max={100}
					step='0.01'
				/>

				<div>
					<label className='label px-0!'>
						<span className='label-text'>Start Date</span>
					</label>
					<input
						type='date'
						name='offerstartDate'
						required
						className='block bg-slate-700 outline-none rounded-md placeholder:text-sm placeholder:text-[#989DBB] focus:ring-0! focus:border px-4 py-3 w-full'
					/>
				</div>

				<div>
					<label className='label px-0!'>
						<span className='label-text'>End Date</span>
					</label>
					<input
						type='date'
						name='offerendDate'
						required
						className='block bg-slate-700 outline-none rounded-md placeholder:text-sm placeholder:text-[#989DBB] focus:ring-0! focus:border px-4 py-3 w-full'
					/>
				</div>

				<div>
					<label className='label px-0!'>
						<span className='label-text'>Apply to Category (optional)</span>
					</label>
					<select
						name='categoryId'
						className='select select-bordered w-full'
						value={selectedCategory}
						onChange={(e) => handleCategoryChange(e.target.value)}>
						<option value=''>None</option>
						{categories.map((cat) => (
							<option key={cat._id} value={cat._id}>
								{cat.name}
							</option>
						))}
					</select>
				</div>

				<div>
					<label className='label px-0!'>
						<span className='label-text'>Apply to Subcategory (optional)</span>
					</label>
					<select
						name='subcategoryId'
						className='select select-bordered w-full'
						value={selectedSubcategory}
						onChange={(e) => handleSubcategoryChange(e.target.value)}
						disabled={!selectedCategory}>
						<option value=''>
							{!selectedCategory
								? 'Select a category first'
								: loadingSubcategories
								? 'Loading...'
								: 'None'}
						</option>
						{filteredSubcategories.map((sub) => (
							<option key={sub._id} value={sub._id}>
								{sub.name}
							</option>
						))}
					</select>
				</div>

				<div>
					<label className='label px-0!'>
						<span className='label-text'>Apply to Product (optional)</span>
					</label>
					<select
						name='productId'
						className='select select-bordered w-full'
						disabled={!selectedCategory}
						defaultValue=''>
						<option value=''>
							{!selectedCategory
								? 'Select a category first'
								: loadingProducts
								? 'Loading products...'
								: 'None'}
						</option>
						{filteredProducts.map((p) => (
							<option key={p._id} value={p._id}>
								{p.productName}
							</option>
						))}
					</select>
				</div>

				<p className='text-sm text-gray-400 text-center'>
					At least one of Category, Subcategory, or Product must be selected.
				</p>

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
