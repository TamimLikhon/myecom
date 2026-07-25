'use client';

import { FaSpinner } from 'react-icons/fa';

interface LoaderProps {
  label?: string;
  className?: string;
}

export default function Loader({ label, className = '' }: LoaderProps) {
  return (
    <div className={`flex items-center justify-center py-10 gap-3 ${className}`} role='status'>
      <FaSpinner className='w-5 h-5 text-blue-600 animate-spin' />
      {label && <span className='text-sm font-medium text-gray-600'>{label}</span>}
    </div>
  );
}
