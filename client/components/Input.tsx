import { MdErrorOutline } from 'react-icons/md';
import type { InputHTMLAttributes } from 'react';

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'name' | 'className' | 'placeholder' | 'required'
>;

interface Props extends NativeInputProps {
  label?: string;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  name: string;
  className?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

const baseInputClasses =
  'w-full rounded-xl bg-white border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none';

export default function Input({
  label,
  type = 'text',
  name,
  className = '',
  placeholder = '',
  required = false,
  error = '',
  ...props
}: Props) {
  const errorClasses = error ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : '';
  return (
    <label className='flex flex-col gap-1.5'>
      {label && (
        <span className='text-sm font-semibold text-gray-700'>
          {label}
          {required && <span className='text-red-500 ml-0.5'>*</span>}
        </span>
      )}
      <input
        className={`${baseInputClasses} ${errorClasses} ${className}`}
        type={type}
        name={name}
        placeholder={placeholder}
        required={required}
        {...props}
      />
      {error && (
        <span className='text-xs text-red-600 flex items-center gap-1'>
          <MdErrorOutline className='w-3.5 h-3.5' />
          {error}
        </span>
      )}
    </label>
  );
}
