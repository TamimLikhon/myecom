'use client';

import { FaSpinner, FaTimes, FaTrash } from 'react-icons/fa';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function DeleteCategory() {
  const router = useRouter();
  const params = useParams<{ categoryId: string }>();
  const categoryId = params.categoryId;
  const { data: session } = useSession();
  const token = session?.user?.expressToken;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories/${categoryId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await res.json();

      if (!result.success) {
        throw new Error(result.message || 'Delete failed');
      }
      router.push('/categories');
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Something went wrong'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
      <div className="mb-4 flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
          <FaTrash className="h-4 w-4 text-red-600" />
        </div>

        <div className="flex-1">
          <h3 className="text-base font-bold leading-tight text-red-900">
            Delete this category?
          </h3>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:gap-3">
        <button
          type="button"
          disabled={loading}
          onClick={() => router.back()}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50 disabled:opacity-50"
        >
          <FaTimes className="h-3 w-3" />
          Cancel
        </button>

        <button
          type="button"
          disabled={loading}
          onClick={handleDelete}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-400"
        >
          {loading ? (
            <>
              <FaSpinner className="h-3 w-3 animate-spin" />
              Deleting...
            </>
          ) : (
            <>
              <FaTrash className="h-3 w-3" />
              Yes, delete
            </>
          )}
        </button>
      </div>
    </div>
  );
}