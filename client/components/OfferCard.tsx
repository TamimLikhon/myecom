'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiEdit2, FiTrash2, FiTag } from 'react-icons/fi';
import { FaSpinner } from 'react-icons/fa';
import { useSession } from 'next-auth/react';
import { useToast } from '@/components/ToastProvider';

interface Offer {
  _id: string;
  offerName: string;
  discountPercentage: number;
  offerstartDate: string;
  offerendDate: string;
  categoryId?: { _id: string; name: string };
  subcategoryId?: { _id: string; name: string };
  productId?: { _id: string; name: string };
}

interface Props {
  offer: Offer;
  onDeleted?: (id: string) => void;
}

export default function OfferCard({ offer, onDeleted }: Props) {
  const router = useRouter();
  const { data: session } = useSession();
  const { show } = useToast();
  const token = session?.user?.expressToken;

  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const handleDelete = async () => {
    setDeleting(true);
    const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/delete-offer/${offer._id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (result.ok) {
      show({ type: 'success', message: 'Offer deleted' });
      onDeleted?.(offer._id);
    } else {
      show({ type: 'error', message: result.statusText || 'Delete failed' });
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <div className='bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col'>
      <div className='bg-green-50 border-b border-green-100 px-4 py-3 flex items-center justify-between'>
        <span className='text-green-700 font-bold text-xl'>{offer.discountPercentage}% OFF</span>
        <span className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold'>
          <FiTag className='w-3 h-3' /> Offer
        </span>
      </div>

      <div className='p-4 flex flex-col flex-1 gap-3'>
        <h2 className='text-gray-900 font-semibold text-base leading-snug'>{offer.offerName}</h2>

        <div className='flex flex-wrap gap-1.5'>
          {offer.categoryId && (
            <span className='inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100'>
              Category: {offer.categoryId.name}
            </span>
          )}
          {offer.subcategoryId && (
            <span className='inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100'>
              Sub: {offer.subcategoryId.name}
            </span>
          )}
          {offer.productId && (
            <span className='inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100'>
              Product: {offer.productId.name}
            </span>
          )}
        </div>

        <div className='flex items-center gap-1 text-gray-500 text-xs mt-auto'>
          <span className='font-medium text-gray-700'>{formatDate(offer.offerstartDate)}</span>
          <span>→</span>
          <span className='font-medium text-gray-700'>{formatDate(offer.offerendDate)}</span>
        </div>

        <div className='pt-3 border-t border-gray-100'>
          {confirming ? (
            <div className='bg-red-50 border border-red-200 rounded-lg p-3'>
              <p className='text-xs text-red-700 font-medium mb-2'>Delete this offer?</p>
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
                onClick={() => router.push(`/admin-controls/offers/${offer._id}`)}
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
