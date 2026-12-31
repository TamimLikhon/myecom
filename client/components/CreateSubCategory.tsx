'use client';

import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import Select from '@/components/Select';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { FormEvent, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ToastProvider';

interface Category {
  _id: string;
  name: string;
}

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

interface Props {
  onCreated?: () => void;
}

export default function CreateSubCategory({ onCreated }: Props) {
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const resultData = (await result.json()) as ApiResponse<Category[]>;

        if (resultData.success && Array.isArray(resultData.data)) {
          setCategories(resultData.data);
        } else {
          setCategories([]);
        }
      } catch {
        setCategories([]);
      }
    };

    void fetchCategories();
  }, [token]);

  const reset = () => {
    setName('');
    setDescription('');
    setCategoryId('');
    setSelectedFile(null);
    setUploadedFile(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!uploadedFile) {
      show({ type: 'error', message: 'Image is required' });
      return;
    }

    setSubmitting(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', uploadedFile);
      uploadFormData.append('folder', 'subcategories');

      const uploadResult = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
        method: 'POST',
        body: uploadFormData,
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const uploadResultData = (await uploadResult.json()) as ApiResponse<{ url: string }>;
      if (!uploadResultData.success || !uploadResultData.data) {
        show({ type: 'error', message: uploadResultData.message || 'Upload failed' });
        setSubmitting(false);
        return;
      }

      const imageUrl = uploadResultData.data.url;

      const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/create-subcategory`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ categoryId, name, description, imageUrl }),
      });

      const resultData = (await result.json()) as ApiResponse<unknown>;
      if (resultData.success) {
        show({ type: 'success', message: 'Subcategory created!' });
        reset();
        onCreated?.();
      } else {
        show({ type: 'error', message: resultData.message || 'Create failed' });
      }
    } catch (err) {
      show({ type: 'error', message: err instanceof Error ? err.message : 'Create failed' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-6 max-w-2xl mx-auto'>
      <div className='flex items-center gap-3 pb-4 mb-5 border-b border-gray-100'>
        <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50'>
          <span className='text-blue-600 text-sm font-bold'>+</span>
        </div>
        <h2 className='text-lg font-bold text-gray-900'>Create Subcategory</h2>
      </div>

      <form onSubmit={handleSubmit} className='space-y-5'>
        <Select
          label='Parent Category'
          name='categoryId'
          required
          placeholder='Select a category'
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          options={categories.map((c) => ({ value: c._id, label: c.name }))}
        />
        <Input
          label='Name'
          type='text'
          name='name'
          placeholder='Subcategory Name'
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Textarea
          label='Description'
          name='description'
          placeholder='Describe this subcategory'
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <FileInput
          name='imageUrl'
          label='Subcategory Image'
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          required
          onFileSelect={setUploadedFile}
        />

        <div className='flex justify-end pt-2'>
          <SubmitButton label='Create Subcategory' pending={submitting} pendingLabel='Creating…' />
        </div>
      </form>
    </div>
  );
}
