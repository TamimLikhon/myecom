'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { FaCheckCircle, FaTimesCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastContextValue {
  show: (t: { type: ToastType; message: string }) => void;
}

const ToastContext = createContext<ToastContextValue>({ show: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

const AUTO_DISMISS_MS = 4000;

const typeStyles: Record<ToastType, { bar: string; icon: ReactNode; iconColor: string }> = {
  success: {
    bar: 'border-l-4 border-green-500',
    icon: <FaCheckCircle className='w-4 h-4 text-green-500' />,
    iconColor: 'text-green-500',
  },
  error: {
    bar: 'border-l-4 border-red-500',
    icon: <FaTimesCircle className='w-4 h-4 text-red-500' />,
    iconColor: 'text-red-500',
  },
  info: {
    bar: 'border-l-4 border-blue-500',
    icon: <FaInfoCircle className='w-4 h-4 text-blue-500' />,
    iconColor: 'text-blue-500',
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback(({ type, message }: { type: ToastType; message: string }) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, AUTO_DISMISS_MS);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className='fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full'>
        {toasts.map((t) => {
          const style = typeStyles[t.type];
          return (
            <div
              key={t.id}
              role='status'
              className={`pointer-events-auto bg-white border border-gray-200 ${style.bar} shadow-lg rounded-xl px-4 py-3 flex items-start gap-3 animate-[slideIn_0.2s_ease-out]`}
            >
              <span className='flex-shrink-0 mt-0.5'>{style.icon}</span>
              <p className='flex-1 text-sm text-gray-700 leading-snug'>{t.message}</p>
              <button
                type='button'
                onClick={() => dismiss(t.id)}
                className='flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors'
                aria-label='Dismiss'
              >
                <FaTimes className='w-3 h-3' />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
