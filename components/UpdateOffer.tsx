'use client';

import { apiFetch } from '@/lib/api';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import { useParams, useRouter } from 'next/navigation';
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

interface OfferFormData {
    offerName: string;
    discountPercentage: number | string;
    offerstartDate: string;
    offerendDate: string;
    categoryId: string;
    subcategoryId: string;
    productId: string;
}

export default function UpdateOffer() {
    const { data: session } = useSession();
    const token = (session?.user as any)?.expressToken;
    const formRef = useRef<HTMLFormElement>(null);
    const successRef = useRef<HTMLParagraphElement>(null);
    const failedRef = useRef<HTMLParagraphElement>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
    const [products, setProducts] = useState<InventoryItem[]>([]);
    const [offerData, setOfferData] = useState<OfferFormData>({
        offerName: '',
        discountPercentage: '',
        offerstartDate: '',
        offerendDate: '',
        categoryId: '',
        subcategoryId: '',
        productId: '',
    });
    const [loadingSubcategories, setLoadingSubcategories] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const router = useRouter();
    const params = useParams<{ offerId: string }>();
    const offerId = params.offerId;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [offerRes, catRes] = await Promise.all([
                    apiFetch<any>(`/api/offers/${offerId}`),
                    apiFetch<Category[]>('/api/categories/all-categories'),
                ]);
                if (catRes.success && catRes.data) setCategories(catRes.data);

                const offer = offerRes.data;
                const toDateInputValue = (dateStr: string) => {
                    const d = new Date(dateStr);
                    return d.toISOString().split('T')[0];
                };

                const catId = offer?.categoryId?._id ?? '';
                const subId = offer?.subcategoryId?._id ?? '';

                setOfferData({
                    offerName: offer?.offerName ?? '',
                    discountPercentage: offer?.discountPercentage ?? '',
                    offerstartDate: offer?.offerstartDate ? toDateInputValue(offer.offerstartDate) : '',
                    offerendDate: offer?.offerendDate ? toDateInputValue(offer.offerendDate) : '',
                    categoryId: catId,
                    subcategoryId: subId,
                    productId: offer?.productId?._id ?? '',
                });

                // Fetch subcategories and products based on the initial category/subcategory
                if (catId) {
                    const subRes = await apiFetch<Subcategory[]>(`/api/subcategories/by-category/${catId}`);
                    if (subRes.success && subRes.data) setSubcategories(subRes.data);
                    
                    if (subId) {
                        const prodRes = await apiFetch<InventoryItem[]>(`/api/offers/subcategory/${subId}/products`);
                        if (prodRes.success && prodRes.data) setProducts(prodRes.data);
                    } else {
                        const prodRes = await apiFetch<InventoryItem[]>(`/api/offers/category/${catId}/products`);
                        if (prodRes.success && prodRes.data) setProducts(prodRes.data);
                    }
                }

                setLoaded(true);
            } catch (error) {
                if (failedRef.current) {
                    failedRef.current.textContent = 'Error fetching Data';
                }
            }
        };

        if (offerId) {
            fetchData();
        }
    }, [offerId]);

    const handleCategoryChange = async (categoryId: string) => {
        setOfferData({ ...offerData, categoryId, subcategoryId: '', productId: '' });
        setSubcategories([]);
        setProducts([]);

        if (!categoryId) return;

        setLoadingSubcategories(true);
        try {
            const [subRes, prodRes] = await Promise.all([
                apiFetch<Subcategory[]>(`/api/subcategories/by-category/${categoryId}`),
                apiFetch<InventoryItem[]>(`/api/offers/category/${categoryId}/products`),
            ]);
            if (subRes.success && subRes.data) setSubcategories(subRes.data);
            if (prodRes.success && prodRes.data) setProducts(prodRes.data);
        } catch {
            setSubcategories([]);
            setProducts([]);
        } finally {
            setLoadingSubcategories(false);
        }
    };

    const handleSubcategoryChange = async (subcategoryId: string) => {
        setOfferData({ ...offerData, subcategoryId, productId: '' });
        setProducts([]);

        if (subcategoryId) {
            try {
                const res = await apiFetch<InventoryItem[]>(`/api/offers/subcategory/${subcategoryId}/products`);
                if (res.success && res.data) setProducts(res.data);
            } catch {
                setProducts([]);
            }
        } else if (offerData.categoryId) {
            handleCategoryChange(offerData.categoryId);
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

        const result = await apiFetch(`/api/offers/update-offer/${offerId}`, {
            method: 'PUT',
            body: JSON.stringify({ offerName, discountPercentage, offerstartDate, offerendDate, categoryId, subcategoryId, productId }),
            token,
        });

        if (result.success) {
            if (successRef.current) {
                successRef.current.textContent = 'Updated successfully!';
            }
            router.replace('/admin-controls/offers');
        } else {
            if (failedRef.current) failedRef.current.textContent = result.message || 'Update failed';
        }
    };

    if (!loaded) return null;

    return (
        <div className='grid place-items-center py-8 w-full'>
            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className='w-[90%] sm:w-145 shadow-xl p-8 rounded-md flex flex-col gap-3 bg-base-100'>
                <h2 className='text-white font-bold text-2xl mb-4 self-center'>
                    Update Offer
                </h2>

                <Input
                    labelAttr='Offer Name'
                    typeAttr='text'
                    nameAttr='offerName'
                    placeholderAttr='Summer Sale 2026'
                    classAttr='w-full'
                    requiredAttr={true}
                    errorAttr=''
                    value={offerData.offerName}
                    onChange={(e) => {
                        setOfferData({ ...offerData, offerName: e.target.value });
                    }}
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
                    value={offerData.discountPercentage}
                    onChange={(e) => {
                        setOfferData({ ...offerData, discountPercentage: e.target.value });
                    }}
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
                        value={offerData.offerstartDate}
                        onChange={(e) => {
                            setOfferData({ ...offerData, offerstartDate: e.target.value });
                        }}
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
                        value={offerData.offerendDate}
                        onChange={(e) => {
                            setOfferData({ ...offerData, offerendDate: e.target.value });
                        }}
                    />
                </div>

                <div>
                    <label className='label px-0!'>
                        <span className='label-text'>Apply to Category (optional)</span>
                    </label>
                    <select
                        name='categoryId'
                        className='select select-bordered w-full'
                        value={offerData.categoryId}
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
                        value={offerData.subcategoryId}
                        onChange={(e) => handleSubcategoryChange(e.target.value)}
                        disabled={!offerData.categoryId}>
                        <option value=''>
                            {!offerData.categoryId
                                ? 'Select a category first'
                                : loadingSubcategories
                                ? 'Loading...'
                                : 'None'}
                        </option>
                        {subcategories.map((sub) => (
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
                        value={offerData.productId}
                        onChange={(e) => {
                            setOfferData({ ...offerData, productId: e.target.value });
                        }}
                        disabled={!offerData.categoryId}>
                        <option value=''>
                            {!offerData.categoryId ? 'Select a category first' : 'None'}
                        </option>
                        {products.map((p) => (
                            <option key={p._id} value={p._id}>
                                {p.name}
                            </option>
                        ))}
                    </select>
                </div>

                <p className='text-sm text-gray-400 text-center mt-2'>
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
