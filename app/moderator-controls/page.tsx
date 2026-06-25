import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import MsgShower from '@/components/MsgShower';
import Link from 'next/link';
import { MdReceiptLong } from 'react-icons/md';

export default async function ModeratorControls() {
    const session = await getServerSession(authOptions);

    if (session?.user?.role === 'moderator') {
        return (
            <div className='min-h-screen bg-white'>
                <div className='max-w-4xl mx-auto px-6 py-8'>
                    {/* Page Header */}
                    <div className='mb-8'>
                        <h1 className='text-2xl font-bold text-gray-900'>Moderator Panel</h1>
                        <p className='text-gray-500 text-sm mt-1'>
                            Welcome back, {session.user?.name || 'Moderator'}. Select a tool below to get started.
                        </p>
                    </div>

                    {/* Divider */}
                    <div className='border-t border-gray-100 mb-8'></div>

                    {/* Section Label */}
                    <p className='text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4'>
                        Available Tools
                    </p>

                    {/* Tool Cards */}
                    <div className='grid grid-cols-2 sm:grid-cols-3 gap-4'>
                        <Link href='/moderator-controls/sales-ledger' className='group'>
                            <div className='bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 cursor-pointer'>
                                <div className='flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 mb-4 group-hover:bg-blue-100 transition-colors'>
                                    <MdReceiptLong className='text-blue-600 h-6 w-6' />
                                </div>
                                <h3 className='text-gray-900 font-semibold text-sm'>Sales Ledger</h3>
                                <p className='text-gray-400 text-xs mt-1 leading-snug'>
                                    Record sales, process checkouts, and download invoices
                                </p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }
    return <MsgShower msg={'You are not authorized'} />;
}
