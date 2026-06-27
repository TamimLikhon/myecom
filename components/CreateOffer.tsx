'use client';

import { apiFetch } from '@/lib/api';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';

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
    name: string;
}

export default function CreateOffer() {
    const { data: session } = useSession();
    const token = (session?.user as any)?.expressToken;
    const formRef = useRef<HTMLFormElement>(null);
    const successRef = useRef<HTMLParagraphElement>(null);
    const failedRef = useRef<HTMLParagraphElement>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [filteredSubcategories, setFilteredSubcategories] = useState<Subcategory[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<InventoryItem[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);

    useEffect(() => {
        apiFetch<Category[]>('/api/categories/all-categories', { token })
            .then((res) => { if (res.success && res.data) setCategories(res.data); })
            .catch(() => setCategories([]));
    }, [token]);

    const handleCategoryChange = async (categoryId: string) => {
        setSelectedCategory(categoryId);
        setFilteredSubcategories([]);
        setFilteredProducts([]);

        if (!categoryId) return;

        setLoadingSubcategories(true);

        try {
            const [subRes, prodRes] = await Promise.all([
                apiFetch<Subcategory[]>(`/api/subcategories/by-category/${categoryId}`, { token }),
                apiFetch<InventoryItem[]>(`/api/offers/category/${categoryId}/products`, { token }),
            ]);
            if (subRes.success && subRes.data) setFilteredSubcategories(subRes.data);
            if (prodRes.success && prodRes.data) setFilteredProducts(prodRes.data);
        } catch {
            setFilteredSubcategories([]);
            setFilteredProducts([]);
        } finally {
            setLoadingSubcategories(false);
        }
    };

    const handleSubcategoryChange = async (subcategoryId: string) => {
        setFilteredProducts([]);

        if (subcategoryId) {
            try {
                const res = await apiFetch<InventoryItem[]>(`/api/offers/subcategory/${subcategoryId}/products`, { token });
                if (res.success && res.data) setFilteredProducts(res.data);
            } catch {
                setFilteredProducts([]);
            }
        } else if (selectedCategory) {
            handleCategoryChange(selectedCategory);
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (successRef.current) successRef.current.textContent = '';
        if (failedRef.current) failedRef.current.textContent = '';

        const form = e.currentTarget;
        const offerName = (form.elements.namedItem('offerName') as HTMLInputElement).value;
        const discountPercentage = parseFloat((form.elements.namedItem('discountPercentage') as HTMLInputElement).value);
        const offerstartDate = (form.elements.namedItem('offerstartDate') as HTMLInputElement).value;
        const offerendDate = (form.elements.namedItem('offerendDate') as HTMLInputElement).value;
        const categoryId = (form.elements.namedItem('categoryId') as HTMLSelectElement).value || undefined;
        const subcategoryId = (form.elements.namedItem('subcategoryId') as HTMLSelectElement).value || undefined;
        const productId = (form.elements.namedItem('productId') as HTMLSelectElement).value || undefined;

        const result = await apiFetch('/api/offers/create-offer', {
            method: 'POST',
            body: JSON.stringify({ offerName, discountPercentage, offerstartDate, offerendDate, categoryId, subcategoryId, productId }),
            token,
        });

        if (result.success) {
            formRef.current?.reset();
            setSelectedCategory('');
            setFilteredSubcategories([]);
            setFilteredProducts([]);
            if (successRef.current) successRef.current.textContent = 'Created!';
        } else {
            if (failedRef.current) failedRef.current.textContent = result.message || 'Create failed';
        }
    };

    return (
        <div className='grid place-items-center py-8 w-full'>
            <form
                ref={formRef}
                onSubmit={handleSubmit}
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
                            {!selectedCategory ? 'Select a category first' : 'None'}
                        </option>
                        {filteredProducts.map((p) => (
                            <option key={p._id} value={p._id}>
                                {p.name}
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
