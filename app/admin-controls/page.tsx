import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import { apiFetch } from '@/lib/api';
import MsgShower from '@/components/MsgShower';
import Link from 'next/link';
import { FiSettings } from 'react-icons/fi';
import {
  MdCategory,
  MdLocalOffer,
  MdStore,
  MdSubdirectoryArrowRight,
} from 'react-icons/md';
import type { IconType } from 'react-icons';

interface DashboardCard {
  href: string;
  title: string;
  Icon: IconType;
  count: number;
  hint: string;
  accent: string;
}

export default async function AdminControls() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== 'admin') {
    return <MsgShower msg='You are not authorized' />;
  }

  // Fetch counts in parallel for the dashboard cards
  const token = session.user.expressToken;
  const [catRes, subRes, invRes, offerRes] = await Promise.all([
    apiFetch<unknown[]>('/api/categories/all-categories', { token }),
    apiFetch<unknown[]>('/api/subcategories/all-subcategories', { token }),
    apiFetch<unknown[]>('/api/inventory', { token }),
    apiFetch<unknown[]>('/api/offers/all-offers', { token }),
  ]);

  const cards: DashboardCard[] = [
    {
      href: '/admin-controls/categories',
      title: 'Categories',
      Icon: MdCategory,
      count: catRes.success && Array.isArray(catRes.data) ? catRes.data.length : 0,
      hint: 'Top-level product groupings',
      accent: 'bg-blue-50 text-blue-600',
    },
    {
      href: '/admin-controls/subcategories',
      title: 'Subcategories',
      Icon: MdSubdirectoryArrowRight,
      count: subRes.success && Array.isArray(subRes.data) ? subRes.data.length : 0,
      hint: 'Categories of products',
      accent: 'bg-purple-50 text-purple-600',
    },
    {
      href: '/admin-controls/inventory',
      title: 'Inventory',
      Icon: MdStore,
      count: invRes.success && Array.isArray(invRes.data) ? invRes.data.length : 0,
      hint: 'Manage your products',
      accent: 'bg-green-50 text-green-600',
    },
    {
      href: '/admin-controls/offers',
      title: 'Offers',
      Icon: MdLocalOffer,
      count: offerRes.success && Array.isArray(offerRes.data) ? offerRes.data.length : 0,
      hint: 'Active discounts & promotions',
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className='space-y-8'>
      <div className='flex items-center justify-between pb-6 border-b border-gray-100'>
        <div className='flex items-center gap-4'>
          <div className='flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50'>
            <FiSettings className='text-blue-600 w-6 h-6' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900'>
              Welcome back{session.user?.name ? `, ${session.user.name.split(' ')[0]}` : ''}
            </h1>
            <p className='text-sm text-gray-500 mt-0.5'>Manage your store, products, and promotions.</p>
          </div>
        </div>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'>
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className='group bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all'
          >
            <div className='flex items-center justify-between mb-4'>
              <div className={`flex items-center justify-center w-12 h-12 rounded-xl ${card.accent}`}>
                <card.Icon className='w-6 h-6' />
              </div>
              <span className='text-2xl font-bold text-gray-900'>{card.count}</span>
            </div>
            <h3 className='text-base font-bold text-gray-900'>{card.title}</h3>
            <p className='text-xs text-gray-500 mt-0.5'>{card.hint}</p>
            <p className='text-xs font-semibold text-blue-600 mt-3 group-hover:translate-x-0.5 transition-transform'>
              Manage →
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
