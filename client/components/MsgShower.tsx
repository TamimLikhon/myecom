'use client';

import { FaInfoCircle } from 'react-icons/fa';

interface Props {
  msg: string;
  variant?: 'info' | 'error';
}

export default function MsgShower({ msg, variant = 'error' }: Props) {
  const isError = variant === 'error';
  return (
    <div className='flex items-center justify-center py-20 px-4 w-full'>
      <div
        className={`bg-white border rounded-2xl shadow-sm p-6 max-w-md w-full text-center ${
          isError ? 'border-red-200' : 'border-gray-200'
        }`}
      >
        <div
          className={`flex items-center justify-center w-12 h-12 rounded-full mx-auto mb-3 ${
            isError ? 'bg-red-50' : 'bg-blue-50'
          }`}
        >
          <FaInfoCircle className={`w-5 h-5 ${isError ? 'text-red-500' : 'text-blue-500'}`} />
        </div>
        <p className={`font-semibold ${isError ? 'text-red-700' : 'text-gray-700'}`}>{msg}</p>
      </div>
    </div>
  );
}
