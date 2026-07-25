import { MdErrorOutline } from 'react-icons/md';
import { FaChevronDown } from 'react-icons/fa';
import type { SelectHTMLAttributes } from 'react';

type NativeSelectProps = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'name' | 'className' | 'required'
>;

export interface SelectOption {
  value: string;
  label: string;
}

interface Props extends NativeSelectProps {
  label?: string;
  name: string;
  className?: string;
  placeholder?: string;
  required?: boolean;
  error?: string;
  options: SelectOption[];
}

const baseSelectClasses =
  'w-full appearance-none rounded-xl bg-white border border-gray-200 pl-4 pr-10 py-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none cursor-pointer';

export default function Select({
  label,
  name,
  className = '',
  placeholder,
  required = false,
  error = '',
  options,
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
      <div className='relative'>
        <select
          className={`${baseSelectClasses} ${errorClasses} ${className}`}
          name={name}
          required={required}
          {...props}
        >
          {placeholder && (
            <option value='' disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <FaChevronDown className='absolute right-4 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none' />
      </div>
      {error && (
        <span className='text-xs text-red-600 flex items-center gap-1'>
          <MdErrorOutline className='w-3.5 h-3.5' />
          {error}
        </span>
      )}
    </label>
  );
}
