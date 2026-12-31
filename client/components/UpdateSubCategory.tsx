'use client';

import FileInput from '@/components/FileInput';
import Input from '@/components/Input';
import Select from '@/components/Select';
import SubmitButton from '@/components/SubmitButton';
import Textarea from '@/components/Textarea';
import { useParams, useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ToastProvider';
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
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/${subcategoryId}`, {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`, {
            headers: { 'Authorization': `Bearer ${token}` },
          }),
        ]);
        const [subData, catData] = await Promise.all([subRes.json(), catRes.json()]);
        if (catData.success && catData.data) setCategories(catData.data);
        if (subData.success && subData.data) {
          const d = subData.data;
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

      const uploadResult = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/upload`, {
        method: 'POST',
        body: uploadFormData,
        headers: { 'Authorization': `Bearer ${token}`},
      });

      if (!uploadResult.ok) {
        show({ type: 'error', message: uploadResult.statusText || 'Upload failed' });
        setSubmitting(false);
        return;
      }
      imageUrl = (await uploadResult.json()).url;
    }

    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/update-subcategory/${subcategoryId}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({
        categoryId: data.categoryId,
        name: data.name,
        description: data.description,
        imageUrl,
      }),
    });

    if (result.ok) {
      show({ type: 'success', message: 'Subcategory updated!' });
      router.replace('/admin-controls/subcategories');
    } else {
      show({ type: 'error', message: result.statusText || 'Update failed' });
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
