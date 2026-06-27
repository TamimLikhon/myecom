import DeleteCategory from '@/components/DeleteCateogry';
import UpdateCategory from '@/components/UpdateCategory';

export default function CategoryDetailPage() {
  return (
    <div className='space-y-8'>
      <div className='flex items-center justify-between pb-6 border-b border-gray-100'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>Category Details</h1>
          <p className='text-sm text-gray-500 mt-0.5'>Update the category information or remove it.</p>
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-[1fr_22rem] gap-8 items-start'>
        <UpdateCategory />
        <DeleteCategory />
      </div>
    </div>
  );
}
