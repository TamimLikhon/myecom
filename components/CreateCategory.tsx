'use client';

import { apiFetch } from '@/lib/api';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { FormEvent, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';

export default function CreateCategory() {
    const { data: session } = useSession();
    const formRef = useRef<HTMLFormElement>(null);
    const successRef = useRef<HTMLParagraphElement>(null);
    const failedRef = useRef<HTMLParagraphElement>(null);
    const [selectedFile, setSelectedFile] = useState<string | null>(null);
    const fileRef = useRef<File | null>(null);
    const token = (session?.user as any)?.expressToken;

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (successRef.current) successRef.current.textContent = '';
        if (failedRef.current) failedRef.current.textContent = '';

        const form = e.currentTarget;
        const name = (form.elements.namedItem('name') as HTMLInputElement).value;
        const description = (form.elements.namedItem('description') as HTMLTextAreaElement).value;

        if (!fileRef.current) {
            if (failedRef.current) failedRef.current.textContent = 'Image is required';
            return;
        }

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

        const result = await apiFetch('/api/categories/create-category', {
            method: 'POST',
            body: JSON.stringify({ name, description, imageUrl: (uploadResult as any).url }),
            token,
        });

        if (result.success) {
            formRef.current?.reset();
            setSelectedFile(null);
            fileRef.current = null;
            if (successRef.current) successRef.current.textContent = 'Created!';
        } else {
            if (failedRef.current) failedRef.current.textContent = result.message || 'Create failed';
        }
    };

    return (
        <div className='grid place-items-center py-8'>
            <form
                ref={formRef}
                onSubmit={handleSubmit}
                className='w-[90%] sm:w-145 shadow-xl p-8 rounded-md flex flex-col gap-3 bg-base-100'>
                <h2 className='text-white font-bold text-2xl mb-4 self-center'>
                    Create Category
                </h2>

                <Input
                    labelAttr='Name'
                    typeAttr='text'
                    nameAttr='name'
                    placeholderAttr='Category Name'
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
