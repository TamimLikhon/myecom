'use client';

import Loader from '@/components/Loader';
import { useEffect, useState } from 'react';
import { FiPlus, FiGrid } from 'react-icons/fi';
import { MdSubdirectoryArrowRight } from 'react-icons/md';
import CreateSubCategory from '@/components/CreateSubCategory';
import SubCategoryCard from '@/components/SubCategoryCard';

interface Subcategory {
  _id: string;
  name: string;
  description: string;
  imageUrl: string;
  categoryId?: { _id: string; name: string };
}

export default function SubcategoriesPage() {
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const fetchSubcategories = async () => {
      setLoading(true);

      try {
        const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/all-subcategories`);
        const data = await result.json();

        if (data.success && data.data) {
          setSubcategories(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch subcategories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubcategories();
  }, [reloadKey]);

  if (loading ) {
    return <Loader label='Loading subcategories…' />;
  }

  return (
    <div className='space-y-8'>
      <div className='flex items-center justify-between pb-6 border-b border-gray-100'>
        <div className='flex items-center gap-4'>
          <div className='flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50'>
            <MdSubdirectoryArrowRight className='text-blue-600 w-6 h-6' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900'>Subcategories</h1>
            <p className='text-sm text-gray-500 mt-0.5'>
              {subcategories.length} {subcategories.length === 1 ? 'subcategory' : 'subcategories'}
            </p>
          </div>
        </div>
        <button
          type='button'
          className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm'
          onClick={() => setCreating((v) => !v)}
        >
          <FiPlus className='w-4 h-4' />
          {creating ? 'Close' : 'Add Subcategory'}
        </button>
      </div>

      {creating ? (
        <CreateSubCategory onCreated={() => { setReloadKey((prev) => prev + 1); setCreating(false); }} />
      ) : subcategories.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-24 gap-4 bg-gray-50 border border-dashed border-gray-200 rounded-2xl'>
          <div className='flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-sm'>
            <FiGrid className='w-9 h-9 text-gray-300' />
          </div>
          <p className='text-gray-500 font-medium'>No subcategories yet</p>
          <button
            type='button'
            className='flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors'
            onClick={() => setCreating(true)}
          >
            <FiPlus className='w-4 h-4' /> Add your first subcategory
          </button>
        </div>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5'>
          {subcategories.map((item) => (
            <SubCategoryCard
              key={item._id}
              subcategory={item}
              onDeleted={(id) => setSubcategories((prev) => prev.filter((s) => s._id !== id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
