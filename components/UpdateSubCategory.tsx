'use client';

import { apiFetch } from '@/lib/api';
import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import Select from '@/components/Select';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/admin/ToastProvider';
import Loader from '@/components/Loader';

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

export default function UpdateSubCategory() {
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;
  const router = useRouter();
  const params = useParams<{ subcategoryId: string }>();
  const subcategoryId = params.subcategoryId;

  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<SubcategoryData>({
    categoryId: '',
    name: '',
    description: '',
    imageUrl: '',
  });
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!subcategoryId) return;
    const fetchData = async () => {
      try {
        const [subRes, catRes] = await Promise.all([
          apiFetch<{ categoryId: string | { _id: string }; name: string; description: string; imageUrl: string }>(
            `/api/subcategories/${subcategoryId}`
          ),
          apiFetch<Category[]>('/api/categories/all-categories'),
        ]);
        if (catRes.success && catRes.data) setCategories(catRes.data);
        if (subRes.success && subRes.data) {
          const d = subRes.data;
          const catId = typeof d.categoryId === 'string' ? d.categoryId : d.categoryId?._id ?? '';
          setData({
            categoryId: catId,
            name: d.name ?? '',
            description: d.description ?? '',
            imageUrl: d.imageUrl ?? '',
          });
          if (d.imageUrl) setSelectedFile(d.imageUrl);
        }
      } catch (err) {
        show({ type: 'error', message: err instanceof Error ? err.message : 'Load failed' });
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [subcategoryId, show]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    let imageUrl = data.imageUrl;
    if (uploadedFile) {
      const uploadFormData = new FormData();
      uploadFormData.append('file', uploadedFile);
      uploadFormData.append('folder', 'subcategories');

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

    const result = await apiFetch(`/api/subcategories/update-subcategory/${subcategoryId}`, {
      method: 'PUT',
      body: JSON.stringify({
        categoryId: data.categoryId,
        name: data.name,
        description: data.description,
        imageUrl,
      }),
      token,
    });

    if (result.success) {
      show({ type: 'success', message: 'Subcategory updated!' });
      router.replace('/admin-controls/subcategories');
    } else {
      show({ type: 'error', message: result.message || 'Update failed' });
    }
    setSubmitting(false);
  };

  if (loading) return <Loader label='Loading subcategory…' />;

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm p-6'>
      <div className='flex items-center gap-3 pb-4 mb-5 border-b border-gray-100'>
        <div className='flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50'>
          <span className='text-blue-600 text-sm font-bold'>✎</span>
        </div>
        <h2 className='text-lg font-bold text-gray-900'>Update Subcategory</h2>
      </div>

      <form onSubmit={handleSubmit} className='space-y-5'>
        <Select
          label='Parent Category'
          name='categoryId'
          required
          placeholder='Select a category'
          value={data.categoryId}
          onChange={(e) => setData({ ...data, categoryId: e.target.value })}
          options={categories.map((c) => ({ value: c._id, label: c.name }))}
        />
        <Input
          label='Name'
          type='text'
          name='name'
          placeholder='Subcategory Name'
          required
          value={data.name}
          onChange={(e) => setData({ ...data, name: e.target.value })}
        />
        <Textarea
          label='Description'
          name='description'
          placeholder='Describe this subcategory'
          required
          rows={4}
          value={data.description}
          onChange={(e) => setData({ ...data, description: e.target.value })}
        />
        <FileInput
          name='imageUrl'
          label='Subcategory Image'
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
