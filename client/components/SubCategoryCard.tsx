'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { MdCategory } from 'react-icons/md';
import { FaSpinner } from 'react-icons/fa';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ToastProvider';

interface SubCategory {
  _id: string;
  name: string;
  imageUrl: string;
  description: string;
  categoryId?: { _id: string; name: string };
}

interface Props {
  subcategory: SubCategory;
  onDeleted?: (id: string) => void;
}

export default function SubCategoryCard({ subcategory, onDeleted }: Props) {
  const router = useRouter();
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/delete-subcategory/${subcategory._id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const data = await result.json();
    if (data.success) {
      show({ type: 'success', message: 'Subcategory deleted' });
      onDeleted?.(subcategory._id);
    } else {
      show({ type: 'error', message: data.message || 'Delete failed' });
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col'>
      {subcategory?.imageUrl ? (
        <div className='relative w-full h-44 bg-gray-50'>
          <Image fill src={subcategory.imageUrl} alt={subcategory.name} className='object-cover' sizes='(max-width: 768px) 100vw, 33vw' />
        </div>
      ) : (
        <div className='w-full h-44 bg-gray-50 flex items-center justify-center'>
          <MdCategory className='w-12 h-12 text-gray-300' />
        </div>
      )}

      <div className='p-4 flex flex-col flex-1 gap-2'>
        <div className='flex items-start justify-between gap-2'>
          <h2 className='text-gray-900 font-semibold text-base'>{subcategory.name}</h2>
          {subcategory.categoryId && (
            <span className='shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100'>
              {subcategory.categoryId.name}
            </span>
          )}
        </div>
        {subcategory.description && (
          <p className='text-gray-500 text-sm leading-relaxed line-clamp-2'>{subcategory.description}</p>
        )}

        <div className='mt-auto pt-3 border-t border-gray-100'>
          {confirming ? (
            <div className='bg-red-50 border border-red-200 rounded-lg p-3'>
              <p className='text-xs text-red-700 font-medium mb-2'>Delete this subcategory?</p>
              <div className='flex gap-2'>
                <button
                  type='button'
                  onClick={handleDelete}
                  disabled={deleting}
                  className='flex-1 flex items-center justify-center gap-1 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors'
                >
                  {deleting ? <FaSpinner className='w-3 h-3 animate-spin' /> : <FiTrash2 className='w-3 h-3' />}
                  Yes
                </button>
                <button
                  type='button'
                  onClick={() => setConfirming(false)}
                  disabled={deleting}
                  className='flex-1 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-3 py-2 rounded-lg transition-colors'
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className='flex gap-2'>
              <button
                type='button'
                className='flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors'
                onClick={() => router.push(`/admin-controls/subcategories/${subcategory._id}`)}
              >
                <FiEdit2 className='w-3.5 h-3.5' /> Edit
              </button>
              <button
                type='button'
                className='flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-red-500 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors'
                onClick={() => setConfirming(true)}
              >
                <FiTrash2 className='w-3.5 h-3.5' /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
