'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaTrash, FaTimes, FaSpinner } from 'react-icons/fa';
import { useSession } from 'next-auth/react';

interface DeleteConfirmerProps {
  modelType: string;
  endpoint: string;
  redirectTo?: string;
  warningText?: string;
}

export default function DeleteConfirmer({
  modelType,
  endpoint,
  redirectTo = '/admin-controls',
  warningText = 'This action cannot be undone.',
}: DeleteConfirmerProps) {
  const { data: session } = useSession();
  const token = session?.user?.expressToken;
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (result.ok) {
        router.replace(redirectTo);
        router.refresh();
      } else {
        setError(result.statusText || 'Delete failed');
        setLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
      setLoading(false);
    }
  };

  return (
    <div className='bg-red-50 border border-red-200 rounded-2xl p-6 shadow-sm'>
      <div className='flex items-start gap-3 mb-4'>
        <div className='flex items-center justify-center w-10 h-10 rounded-full bg-red-100 shrink-0'>
          <FaTrash className='w-4 h-4 text-red-600' />
        </div>
        <div className='flex-1'>
          <h3 className='text-base font-bold text-red-900 leading-tight'>Delete this {modelType}?</h3>
          <p className='text-sm text-red-700 mt-1 leading-snug'>{warningText}</p>
        </div>
      </div>

      {error && (
        <div className='bg-white border border-red-200 rounded-lg px-3 py-2 mb-4 text-sm text-red-600'>
          {error}
        </div>
      )}

      <div className='flex flex-col-reverse sm:flex-row gap-2 sm:gap-3'>
        <button
          type='button'
          onClick={() => router.back()}
          disabled={loading}
          className='flex-1 flex items-center justify-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors disabled:opacity-50'
        >
          <FaTimes className='w-3 h-3' />
          Cancel
        </button>
        <button
          type='button'
          onClick={handleConfirm}
          disabled={loading}
          className='flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-colors shadow-sm disabled:bg-red-400 disabled:cursor-not-allowed'
        >
          {loading ? (
            <>
              <FaSpinner className='w-3 h-3 animate-spin' />
              Deleting…
            </>
          ) : (
            <>
              <FaTrash className='w-3 h-3' />
              Yes, delete
            </>
          )}
        </button>
      </div>
    </div>
  );
}
