'use client';

import { useCompare } from '@/components/CompareProvider';
import { FaPlus, FaCheck } from 'react-icons/fa';

interface CompareComponentProps {
  productId: string;
}

export default function CompareComponent({ productId }: CompareComponentProps) {
  const { isInCompare, toggleCompare, isFull, loading } = useCompare();
  const isComparing = isInCompare(productId);
  const limitReached = isFull && !isComparing;

  const handleClick = () => {
    if (limitReached) return;
    void toggleCompare(productId);
  };

  const baseClass =
    'btn rounded-lg w-full sm:w-auto gap-2 transition-all border font-medium';

  if (isComparing) {
    return (
      <button
        type='button'
        onClick={handleClick}
        disabled={loading}
        className={`${baseClass} bg-primary/15 border-primary text-primary hover:bg-primary/25`}
        aria-pressed
      >
        <FaCheck className='w-3.5 h-3.5' />
        Comparing
      </button>
    );
  }

  return (
    <button
      type='button'
      onClick={handleClick}
      disabled={loading || limitReached}
      title={limitReached ? 'Limit reached — remove a product to compare another' : 'Add to compare'}
      className={`${baseClass} ${
        limitReached
          ? 'bg-base-200 border-base-content/10 text-base-content/40 cursor-not-allowed'
          : 'bg-base-100 border-base-content/20 text-base-content hover:border-primary/60 hover:text-primary'
      }`}
    >
      <FaPlus className='w-3.5 h-3.5' />
      Compare
    </button>
  );
}
