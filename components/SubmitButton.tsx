'use client';

import { FaSpinner } from 'react-icons/fa';
import type { ButtonHTMLAttributes } from 'react';

type NativeButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

interface Props extends NativeButtonProps {
  label?: string;
  pending?: boolean;
  pendingLabel?: string;
  className?: string;
}

export default function SubmitButton({
  label = 'Save',
  pending = false,
  pendingLabel = 'Saving…',
  className = '',
  disabled,
  ...rest
}: Props) {
  const base =
    'inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm';

  return (
    <button type='submit' disabled={disabled || pending} className={`${base} ${className}`} {...rest}>
      {pending && <FaSpinner className='w-3.5 h-3.5 animate-spin' />}
      <span>{pending ? pendingLabel : label}</span>
    </button>
  );
}
