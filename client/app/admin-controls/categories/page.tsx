'use client';

import CategoryCard from '@/components/CategoryCard';
import Loader from '@/components/Loader';
import CreateCategory from '@/components/CreateCategory';
import { useEffect, useState } from 'react';
import { FiPlus, FiGrid } from 'react-icons/fi';
import { MdCategory } from 'react-icons/md';

interface Category {
  _id: string;
  name: string;
  imageUrl: string;
  description: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`
        );

        const data = await res.json();

        if (data.success) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [reloadKey]);

  if (loading) return <Loader label="Loading categories..." />;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between pb-6 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50">
            <MdCategory className="w-6 h-6 text-blue-600" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Categories
            </h1>

            <p className="mt-0.5 text-sm text-gray-500">
              {categories.length}{' '}
              {categories.length === 1 ? 'category' : 'categories'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCreating(prev => !prev)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          <FiPlus className="w-4 h-4" />
          {creating ? 'Close' : 'Add Category'}
        </button>
      </div>

      {creating ? (
        <CreateCategory
          onCreated={() => {
            setReloadKey(prev => prev + 1);
            setCreating(false);
          }}
        />
      ) : categories.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-gray-200 bg-gray-50 py-24">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-sm">
            <FiGrid className="h-9 w-9 text-gray-300" />
          </div>

          <p className="font-medium text-gray-500">
            No categories yet
          </p>

          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <FiPlus className="w-4 h-4" />
            Add your first category
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(category => (
            <CategoryCard
              key={category._id}
              category={category}
              onDeleted={id =>
                setCategories(prev => prev.filter(c => c._id !== id))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
