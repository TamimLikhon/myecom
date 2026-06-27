'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FiEdit2, FiTrash2, FiTag } from 'react-icons/fi';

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

import { useSession } from 'next-auth/react';

export default function OfferCard({ offer }: { offer: Offer }) {
    const router = useRouter();
    const { data: session } = useSession();
    const token = (session?.user as any)?.expressToken;

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

    return (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
            {/* Discount Banner */}
            <div className="bg-green-50 border-b border-green-100 px-4 py-3 flex items-center justify-between">
                <span className="text-green-700 font-bold text-xl">{offer.discountPercentage}% OFF</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold">
                    <FiTag className="w-3 h-3" /> Offer
                </span>
            </div>

            {/* Body */}
            <div className="p-4 flex flex-col flex-1 gap-3">
                <h2 className="text-gray-900 font-semibold text-base leading-snug">{offer.offerName}</h2>

                {/* Chips */}
                <div className="flex flex-wrap gap-1.5">
                    {offer.categoryId && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            Category: {offer.categoryId.name}
                        </span>
                    )}
                    {offer.subcategoryId && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
                            Sub: {offer.subcategoryId.name}
                        </span>
                    )}
                    {offer.productId && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-100">
                            Product: {offer.productId.name}
                        </span>
                    )}
                </div>

                {/* Dates */}
                <div className="flex items-center gap-1 text-gray-500 text-xs mt-auto">
                    <span className="font-medium text-gray-700">{formatDate(offer.offerstartDate)}</span>
                    <span>→</span>
                    <span className="font-medium text-gray-700">{formatDate(offer.offerendDate)}</span>
                </div>
                <div className="flex gap-2 mt-auto pt-3 border-t border-gray-100">
                    <button
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-blue-600 text-blue-600 text-sm font-medium hover:bg-blue-50 transition-colors"
                        onClick={() => router.push(`/admin-controls/offers/${offer._id}`)}>
                        <FiEdit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-red-500 text-red-500 text-sm font-medium hover:bg-red-50 transition-colors"
                        onClick={async () => {
                            if (confirm('Are you sure you want to delete this offer?')) {
                                try {
                                    const { apiFetch } = await import('@/lib/api');
                                    await apiFetch(`/api/offers/delete-offer/${offer._id}`, { 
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
