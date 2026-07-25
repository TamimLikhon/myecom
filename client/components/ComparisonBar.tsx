'use client';

import Link from 'next/link';
import Image from 'next/image';
import { FaTimes } from 'react-icons/fa';
import { useCompare } from '@/components/CompareProvider';

export default function ComparisonBar() {
  const { items, removeFromCompare } = useCompare();
  const visible = items.length >= 2;

  return (
    <div
      aria-hidden={!visible}
      className={`fixed bottom-0 inset-x-0 z-40 transition-transform duration-300 ${
        visible ? 'translate-y-0' : 'translate-y-full'
      }`}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 pb-3">
        <div className="flex items-center gap-3 bg-base-100 border border-base-content/10 shadow-2xl rounded-2xl p-3 backdrop-blur">
          <div className="flex-1 flex items-center gap-2 overflow-x-auto">
            {items.map((item) => (
              <div
                key={item._id}
                className="relative flex items-center gap-2 bg-base-200/50 border border-base-content/10 rounded-lg pl-1 pr-7 py-1 flex-shrink-0"
              >
                <div className="relative w-10 h-10 rounded-md overflow-hidden bg-base-300 flex-shrink-0">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="40px" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-base-content/40 text-xs">
                      N/A
                    </div>
                  )}
                </div>
                <span className="text-xs font-medium max-w-32 truncate">{item.name}</span>
                <button
                  type="button"
                  onClick={() => removeFromCompare(item._id)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-base-300 hover:bg-error hover:text-error-content flex items-center justify-center transition-colors"
                  aria-label={`Remove ${item.name} from comparison`}
                >
                  <FaTimes className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>
          <Link
            href="/compare"
            className="btn btn-primary btn-sm rounded-lg gap-2 flex-shrink-0"
          >
            Compare Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
