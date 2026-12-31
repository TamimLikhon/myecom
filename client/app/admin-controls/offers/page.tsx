'use client';

import Loader from '@/components/Loader';
import { useEffect, useState } from 'react';
import { FiPlus, FiTag } from 'react-icons/fi';
import { MdLocalOffer } from 'react-icons/md';
import CreateOffer from '@/components/CreateOffer';
import OfferCard from '@/components/OfferCard';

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

export default function OffersPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const fetchOffers = async () => {
      setLoading(true);

      try {
        const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/offers/all-offers`);
        const data = await result.json();

        if (data.success && data.data) {
          setOffers(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch offers:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOffers();
  }, [reloadKey]);

  if (loading ) {
    return <Loader label='Loading offers…' />;
  }

  return (
    <div className='space-y-8'>
      <div className='flex items-center justify-between pb-6 border-b border-gray-100'>
        <div className='flex items-center gap-4'>
          <div className='flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50'>
            <MdLocalOffer className='text-blue-600 w-6 h-6' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900'>Offers</h1>
            <p className='text-sm text-gray-500 mt-0.5'>
              {offers.length} active {offers.length === 1 ? 'offer' : 'offers'}
            </p>
          </div>
        </div>
        <button
          type='button'
          className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm'
          onClick={() => setCreating((v) => !v)}
        >
          <FiPlus className='w-4 h-4' />
          {creating ? 'Close' : 'Add Offer'}
        </button>
      </div>

      {creating ? (
        <CreateOffer onCreated={() => { setReloadKey((prev) => prev + 1); setCreating(false); }} />
      ) : offers.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-24 gap-4 bg-gray-50 border border-dashed border-gray-200 rounded-2xl'>
          <div className='flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-sm'>
            <FiTag className='w-9 h-9 text-gray-300' />
          </div>
          <p className='text-gray-500 font-medium'>No offers yet</p>
          <button
            type='button'
            className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors'
            onClick={() => setCreating(true)}
          >
            <FiPlus className='w-4 h-4' /> Create your first offer
          </button>
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
          {offers.map((offer) => (
            <OfferCard
              key={offer._id}
              offer={offer}
              onDeleted={(id) => setOffers((prev) => prev.filter((o) => o._id !== id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
