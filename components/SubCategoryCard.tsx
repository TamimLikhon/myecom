'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { MdCategory } from 'react-icons/md';

interface SubCategory {
    _id: string;
    name: string;
    imageUrl: string;
    description: string;
}

import { useSession } from 'next-auth/react';

export default function SubCategoryCard({ subcategory }: { subcategory: SubCategory }) {
    const router = useRouter();
    const { data: session } = useSession();
    const token = (session?.user as any)?.expressToken;

    return (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 w-full md:w-80 overflow-hidden flex flex-col">
            {subcategory?.imageUrl ? (
                <div className="relative w-full h-44 bg-gray-50">
                    <Image
                        fill
                        src={subcategory.imageUrl}
                        alt={subcategory.name}
                        className="object-cover"
                    />
                </div>
            ) : (
                <div className="w-full h-44 bg-gray-50 flex items-center justify-center">
                    <MdCategory className="w-12 h-12 text-gray-300" />
                </div>
            )}

            <div className="p-4 flex flex-col flex-1 gap-2">
                <div className="flex items-start justify-between gap-2">
                    <h2 className="text-gray-900 font-semibold text-base">{subcategory.name}</h2>
                    {(subcategory as any).categoryId && (
                        <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            {(subcategory as any).categoryId.name}
                        </span>
                    )}
                </div>
                {subcategory.description && (
                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">{subcategory.description}</p>
                )}
                <div className="flex gap-2 mt-auto pt-3 border-t border-gray-100">
                    <button
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors"
                        onClick={() => router.push(`/admin-controls/subcategories/${subcategory._id}`)}>
                        <FiEdit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-red-500 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors"
                        onClick={async () => {
                            if (confirm('Are you sure you want to delete this subcategory?')) {
                                try {
                                    const { apiFetch } = await import('@/lib/api');
                                    await apiFetch(`/api/subcategories/delete-subcategory/${subcategory._id}`, { 
                                        method: 'DELETE',
                                        token: token
                                    });
                                    window.location.reload();
                                } catch (err) {
                                    console.error(err);
                                }
                            }
                        }}>
                        <FiTrash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
