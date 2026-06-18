'use client';
import Cart from '@/components/CustomerCart';
import Order from '@/components/CustomerOrder';
import Loader from '@/components/Loader';
import SigninBtn from '@/components/SigninBtn';
import { signOut, useSession } from 'next-auth/react';
import Image from 'next/image';
import React, { useState } from 'react';

export default function Profile() {
  const { status, data: session } = useSession();
  const [activeTab, setActiveTab] = useState<number>(0);

  const tabs = [
    { title: 'Cart', component: <Cart /> },
    { title: 'Orders', component: <Order /> },
  ];

  if (status === 'loading') {
    return <Loader />;
  }

  if (status !== 'authenticated') {
    return (
      <div className='flex items-center justify-center min-h-[70vh]'>
        <SigninBtn />
      </div>
    );
  }

  return (
    <main className='min-h-screen py-10'>
      <div className='mx-auto max-w-2xl px-5 sm:px-8'>
        {/* Profile Card */}
        <div className='card bg-base-100 border border-base-content/10 rounded-2xl shadow-sm'>
          <div className='card-body items-center text-center p-6 sm:p-8'>
            <div className='avatar'>
              <div className='w-24 h-24 rounded-full ring ring-primary/20 ring-offset-2 ring-offset-base-100'>
                <Image
                  src={session?.user?.image || ''}
                  alt='user avatar'
                  width={96}
                  height={96}
                  className='rounded-full'
                />
              </div>
            </div>
            <h2 className='text-xl font-bold mt-3'>{session?.user?.name}</h2>
            <p className='text-sm text-base-content/60'>{session?.user?.email}</p>

            <button
              className='btn btn-outline btn-sm mt-4 rounded-xl'
              onClick={() => signOut()}
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className='mt-6'>
          <div className='tabs tabs-boxed bg-base-200/50 rounded-xl p-1 justify-center'>
            {tabs.map((tab, index) => (
              <button
                key={index}
                className={`tab tab-sm rounded-lg transition-colors ${
                  activeTab === index ? 'tab-active bg-primary text-primary-content' : ''
                }`}
                onClick={() => setActiveTab(index)}
              >
                {tab.title}
              </button>
            ))}
          </div>

          <div className='mt-4'>{tabs[activeTab].component}</div>
        </div>
      </div>
    </main>
  );
}
