'use client';

import { signOut } from 'next-auth/react';
import { FaSignOutAlt } from 'react-icons/fa';
import { FiSettings } from 'react-icons/fi';

interface AdminHeaderProps {
  userName?: string | null;
  userRole?: string | null;
  userImage?: string | null;
}

export default function AdminHeader({ userName, userRole, userImage }: AdminHeaderProps) {
  const initials = userName
    ? userName
        .split(' ')
        .map((s) => s.charAt(0))
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'A';

  return (
    <header className='bg-white border-b border-gray-200 sticky top-0 z-30'>
      <div className='max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4'>
        <div className='flex items-center gap-3'>
          <div className='flex items-center justify-center w-9 h-9 rounded-xl bg-blue-50'>
            <FiSettings className='w-4 h-4 text-blue-600' />
          </div>
          <div>
            <h1 className='text-sm font-bold text-gray-900 leading-tight'>Admin Controls</h1>
            <p className='text-xs text-gray-500 leading-tight'>Manage your store</p>
          </div>
        </div>

        <div className='flex items-center gap-3'>
          <div className='hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-xl bg-gray-50'>
            <div className='w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold overflow-hidden'>
              {userImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={userImage} alt={userName || 'admin'} className='w-full h-full object-cover' />
              ) : (
                initials
              )}
            </div>
            <div className='flex flex-col leading-tight'>
              <span className='text-xs font-semibold text-gray-900'>{userName || 'Admin'}</span>
              {userRole && (
                <span className='text-[10px] uppercase tracking-wider font-semibold text-blue-700'>
                  {userRole}
                </span>
              )}
            </div>
          </div>

          <button
            type='button'
            onClick={() => void signOut({ callbackUrl: '/' })}
            className='flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-3 py-2 rounded-xl transition-colors'
          >
            <FaSignOutAlt className='w-3 h-3' />
            <span className='hidden sm:inline'>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
