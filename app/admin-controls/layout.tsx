import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { ToastProvider } from '@/components/admin/ToastProvider';
import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import MsgShower from '@/components/MsgShower';
import type { ReactNode } from 'react';

export default async function AdminControlsLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);

  if (session?.user?.role !== 'admin') {
    return <MsgShower msg='You are not authorized' />;
  }

  return (
    <ToastProvider>
      <div className='min-h-screen bg-gray-50'>
        <AdminHeader
          userName={session.user?.name}
          userRole={session.user?.role}
          userImage={session.user?.image ?? null}
        />
        <div className='max-w-7xl mx-auto w-full px-6 py-8 grid grid-cols-1 md:grid-cols-[16rem_1fr] gap-8'>
          <aside className='md:sticky md:top-20 self-start'>
            <AdminSidebar />
          </aside>
          <main className='bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm min-h-[600px]'>
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
