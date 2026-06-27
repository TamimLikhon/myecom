'use client';

import DeleteConfirmer from '@/components/DeleteConfirmer';
import { useParams } from 'next/navigation';

export default function DeleteCategory() {
  const params = useParams<{ categoryId: string }>();
  const categoryId = params.categoryId;

  return (
    <DeleteConfirmer
      modelType='Category'
      endpoint={`/api/categories/delete-category/${categoryId}`}
      redirectTo='/admin-controls/categories'
      warningText='All products and subcategories linked to this category may also be affected.'
    />
  );
}
