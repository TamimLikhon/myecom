'use client';

import { apiFetch } from '@/lib/api';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/admin/ToastProvider';
import Loader from '@/components/Loader';

interface CategoryData {
  name: string;
  description: string;
  imageUrl: string;
}

export default function UpdateCategory() {
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;
  const router = useRouter();
  const params = useParams<{ categoryId: string }>();
  const categoryId = params.categoryId;

  const [data, setData] = useState<CategoryData>({ name: '', description: '', imageUrl: '' });
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!categoryId) return;
    const fetchData = async () => {
      try {
        const result = await apiFetch<CategoryData>(`/api/categories/${categoryId}`);
        if (result.success && result.data) {
          setData(result.data);
          if (result.data.imageUrl) setSelectedFile(result.data.imageUrl);
        } else {
          show({ type: 'error', message: result.message || 'Failed to load' });
        }
      } catch (err) {
        show({ type: 'error', message: err instanceof Error ? err.message : 'Load failed' });
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [categoryId, show]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    let imageUrl = data.imageUrl;
    if (uploadedFile) {
      const uploadFormData = new FormData();
      uploadFormData.append('file', uploadedFile);
      uploadFormData.append('folder', 'categories');

      const uploadResult = await apiFetch<{ url: string }>('/api/upload', {
        method: 'POST',
        body: uploadFormData,
        token,
      });

      if (!uploadResult.success || !uploadResult.data) {
        show({ type: 'error', message: uploadResult.message || 'Upload failed' });
        setSubmitting(false);
        return;
      }
      imageUrl = (uploadResult.data as { url: string }).url;
    }

    const result = await apiFetch(`/api/categories/update-category/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify({ name: data.name, description: data.description, imageUrl }),
      token,
    });

    if (result.success) {
      show({ type: 'success', message: 'Category updated!' });
      router.replace('/admin-controls/categories');
    } else {
      show({ type: 'error', message: result.message || 'Update failed' });
    }
    setSubmitting(false);
  };

  if (loading) return <Loader label='Loading category…' />;

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-6'>
      <div className='flex items-center gap-3 pb-4 mb-5 border-b border-gray-100'>
        <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50'>
          <span className='text-blue-600 text-sm font-bold'>✎</span>
        </div>
        <h2 className='text-lg font-bold text-gray-900'>Update Category</h2>
      </div>

      <form onSubmit={handleSubmit} className='space-y-5'>
        <Input
          label='Name'
          type='text'
          name='name'
          placeholder='Category Name'
          required
          value={data.name}
          onChange={(e) => setData({ ...data, name: e.target.value })}
        />
        <Textarea
          label='Description'
          name='description'
          placeholder='Describe this category'
          required
          rows={4}
          value={data.description}
          onChange={(e) => setData({ ...data, description: e.target.value })}
        />
        <FileInput
          name='imageUrl'
          label='Category Image'
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          onFileSelect={setUploadedFile}
        />

        <div className='flex justify-end pt-2'>
          <SubmitButton label='Save Changes' pending={submitting} pendingLabel='Saving…' />
        </div>
      </form>
    </div>
  );
}
