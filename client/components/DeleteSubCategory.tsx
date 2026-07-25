'use client';

import DeleteConfirmer from '@/components/DeleteConfirmer';
import { useParams } from 'next/navigation';

export default function DeleteSubCategory() {
  const params = useParams<{ subcategoryId: string }>();
  const subcategoryId = params.subcategoryId;

  return (
    <DeleteConfirmer
      modelType='Subcategory'
      endpoint={`/api/subcategories/delete-subcategory/${subcategoryId}`}
      redirectTo='/admin-controls/subcategories'
      warningText='Products linked to this subcategory may also be affected.'
    />
  );
}
