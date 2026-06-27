'use client';

import { apiFetch } from '@/lib/api';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';

interface CategoryData {
    name: string;
    description: string;
    imageUrl: string;
}

export default function UpdateCategory() {
    const { data: session } = useSession();
    const token = (session?.user as any)?.expressToken;
    const formRef = useRef<HTMLFormElement>(null);
    const successRef = useRef<HTMLParagraphElement>(null);
    const failedRef = useRef<HTMLParagraphElement>(null);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const [categoryData, setCategoryData] = useState<CategoryData>({
        name: '',
        description: '',
        imageUrl: '',
        });
    const fileRef = useRef<File | null>(null);
    const router = useRouter();
    const params = useParams<{ categoryId: string }>();
    const categoryId = params.categoryId;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await apiFetch<CategoryData>(`/api/categories/${categoryId}`);
                if (result.success && result.data) {
                    setCategoryData(result.data);
                    if (result.data.imageUrl) {
                        setSelectedFile(result.data.imageUrl);
                    }
                }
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

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (successRef.current) successRef.current.textContent = '';
        if (failedRef.current) failedRef.current.textContent = '';

        const name = categoryData.name;
        const description = categoryData.description;

        let imageUrl = categoryData.imageUrl;
        if (fileRef.current) {
            const uploadFormData = new FormData();
            uploadFormData.append('file', fileRef.current);
            uploadFormData.append('folder', 'categories');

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

        const result = await apiFetch(`/api/categories/update-category/${categoryId}`, {
            method: 'PUT',
            body: JSON.stringify({ name, description, imageUrl }),
            token,
        });

        if (result.success) {
            formRef.current?.reset();
            setSelectedFile(null);
            fileRef.current = null;
            if (successRef.current) {
                successRef.current.textContent = 'Updated successfully!';
            }
            router.replace('/admin-controls/categories');
        } else {
            if (failedRef.current) failedRef.current.textContent = result.message || 'Update failed';
        }
    };

    return (
        <div className='grid place-items-center w-full'>
            <form
                ref={formRef}
                onSubmit={handleSubmit}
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
