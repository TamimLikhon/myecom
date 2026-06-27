'use client';

import { apiFetch } from '@/lib/api';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';

interface Category {
    _id: string;
    name: string;
}

interface SubcategoryData {
    categoryId: string;
    name: string;
    description: string;
    imageUrl: string;
}

export default function UpdateSubcategory() {
    const { data: session } = useSession();
    const token = (session?.user as any)?.expressToken;
    const formRef = useRef<HTMLFormElement>(null);
    const successRef = useRef<HTMLParagraphElement>(null);
    const failedRef = useRef<HTMLParagraphElement>(null);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [subcategoryData, setSubcategoryData] = useState<SubcategoryData>({
        categoryId: '',
        name: '',
        description: '',
        imageUrl: '',
    });
    const fileRef = useRef<File | null>(null);
    const router = useRouter();
    const params = useParams<{ subcategoryId: string }>();
    const subcategoryId = params.subcategoryId;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [subRes, catRes] = await Promise.all([
                    apiFetch<SubcategoryData>(`/api/subcategories/${subcategoryId}`),
                    apiFetch<Category[]>('/api/categories/all-categories'),
                ]);
                if (catRes.success && catRes.data) setCategories(catRes.data);
                if (subRes.success && subRes.data) {
                    const d = subRes.data as any;
                    setSubcategoryData({
                        categoryId: d.categoryId?._id ?? d.categoryId ?? '',
                        name: d.name ?? '',
                        description: d.description ?? '',
                        imageUrl: d.imageUrl ?? '',
                    });
                    if (d.imageUrl) setSelectedFile(d.imageUrl);
                }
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

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (successRef.current) successRef.current.textContent = '';
        if (failedRef.current) failedRef.current.textContent = '';

        const form = e.currentTarget;
        const categoryId = (form.elements.namedItem('categoryId') as HTMLSelectElement).value;
        const name = (form.elements.namedItem('name') as HTMLInputElement).value;
        const description = (form.elements.namedItem('description') as HTMLTextAreaElement).value;

        let imageUrl = subcategoryData.imageUrl;
        if (fileRef.current) {
            const uploadFormData = new FormData();
            uploadFormData.append('file', fileRef.current);
            uploadFormData.append('folder', 'subcategories');

            const uploadResult = await apiFetch<{ url: string }>('/api/upload', {
                method: 'POST',
                body: uploadFormData,
                token,
            });

            if (!uploadResult.success) {
                if (failedRef.current) failedRef.current.textContent = uploadResult.message || 'Upload failed';
                return;
            }
            imageUrl = (uploadResult as any).url as string;
        }

        const result = await apiFetch(`/api/subcategories/update-subcategory/${subcategoryId}`, {
            method: 'PUT',
            body: JSON.stringify({ categoryId, name, description, imageUrl }),
            token,
        });

        if (result.success) {
            formRef.current?.reset();
            setSelectedFile(null);
            fileRef.current = null;
            if (successRef.current) {
                successRef.current.textContent = 'Updated successfully!';
            }
            router.replace('/admin-controls/subcategories');
        } else {
            if (failedRef.current) failedRef.current.textContent = result.message || 'Update failed';
        }
    };

    return (
        <div className='grid place-items-center py-8 w-full'>
            <form
                ref={formRef}
                onSubmit={handleSubmit}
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
                    onFileSelect={(file) => { fileRef.current = file; }}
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
