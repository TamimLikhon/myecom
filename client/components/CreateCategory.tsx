'use client';

import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { FormEvent, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ToastProvider';

interface Props {
  onCreated?: () => void;
}

export default function CreateCategory({ onCreated }: Props) {
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setName('');
    setDescription('');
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
      uploadFormData.append('folder', 'categories');

      const uploadResult = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
        method: 'POST',
        body: uploadFormData,
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const uploadResultData = await uploadResult.json();
      if (!uploadResultData.success || !uploadResultData.data) {
        show({ type: 'error', message: uploadResultData.message || 'Upload failed' });
        setSubmitting(false);
        return;
      }

      const imageUrl = (uploadResultData.data as { url: string }).url;

      const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/create-category`, {
        method: 'POST',
        body: JSON.stringify({ name, description, imageUrl }),
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const resultData = await result.json();
      if (resultData.success) {
        show({ type: 'success', message: 'Category created!' });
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
        <h2 className='text-lg font-bold text-gray-900'>Create Category</h2>
      </div>

      <form onSubmit={handleSubmit} className='space-y-5'>
        <Input
          label='Name'
          type='text'
          name='name'
          placeholder='Category Name'
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Textarea
          label='Description'
          name='description'
          placeholder='Describe this category'
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <FileInput
          name='imageUrl'
          label='Category Image'
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          required
          onFileSelect={setUploadedFile}
        />

        <div className='flex justify-end pt-2'>
          <SubmitButton label='Create Category' pending={submitting} pendingLabel='Creating…' />
        </div>
      </form>
    </div>
  );
}
