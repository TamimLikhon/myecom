'use client';

import DeleteConfirmer from '@/components/DeleteConfirmer';
import { useParams } from 'next/navigation';

export default function DeleteOffer() {
  const params = useParams<{ offerId: string }>();
  const offerId = params.offerId;

  return (
    <DeleteConfirmer
      modelType='Offer'
      endpoint={`/api/offers/delete-offer/${offerId}`}
      redirectTo='/admin-controls/offers'
      warningText='Products with this offer applied will lose their discount.'
    />
  );
}
