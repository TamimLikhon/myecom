'use client';

import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { apiFetch } from '@/lib/api';

interface CompareProduct {
  _id: string;
  name: string;
  price?: number;
  basePrice?: number;
  salePrice?: number;
  imageUrl: string;
  description?: string;
  category?: { _id?: string; name?: string };
  slug?: string;
}

interface CompareContextValue {
  items: CompareProduct[];
  isInCompare: (productId: string) => boolean;
  toggleCompare: (productId: string) => Promise<void>;
  removeFromCompare: (productId: string) => Promise<void>;
  isFull: boolean;
  loading: boolean;
}

const CompareContext = createContext<CompareContextValue>({
  items: [],
  isInCompare: () => false,
  toggleCompare: async () => {},
  removeFromCompare: async () => {},
  isFull: false,
  loading: false,
});

export function useCompare() {
  return useContext(CompareContext);
}

const MAX_COMPARE = 4;

export function CompareProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const [items, setItems] = useState<CompareProduct[]>([]);
  const [loading, setLoading] = useState(false);

  const token = session?.user?.expressToken;

  useEffect(() => {
    if (!token) {
      // Clear items when user signs out
      Promise.resolve().then(() => setItems([]));
      return;
    }
    apiFetch('/api/compare', { token }).then((result) => {
      if (result.success && result.data) {
        const productIds = result.data.productIds || [];
        setItems(Array.isArray(productIds) ? productIds : []);
      }
    });
  }, [token]);

  const isInCompare = useCallback(
    (productId: string) => items.some((p) => p._id === productId),
    [items]
  );

  const isFull = items.length >= MAX_COMPARE;

  const toggleCompare = useCallback(
    async (productId: string) => {
      if (!token) return;
      setLoading(true);

      if (isInCompare(productId)) {
        const result = await apiFetch(`/api/compare/${productId}`, {
          method: 'DELETE',
          token,
        });
        if (result.success && result.data) {
          const productIds = result.data.productIds || [];
          setItems(Array.isArray(productIds) ? productIds : []);
        }
      } else {
        if (isFull) {
          setLoading(false);
          return;
        }
        const result = await apiFetch('/api/compare/add', {
          method: 'POST',
          token,
          body: JSON.stringify({ productId }),
        });
        if (result.success && result.data) {
          const productIds = result.data.productIds || [];
          setItems(Array.isArray(productIds) ? productIds : []);
        }
      }

      setLoading(false);
    },
    [token, isInCompare, isFull]
  );

  const removeFromCompare = useCallback(
    async (productId: string) => {
      if (!token) return;
      const result = await apiFetch(`/api/compare/${productId}`, {
        method: 'DELETE',
        token,
      });
      if (result.success && result.data) {
        const productIds = result.data.productIds || [];
        setItems(Array.isArray(productIds) ? productIds : []);
      }
    },
    [token]
  );

  return (
    <CompareContext.Provider
      value={{ items, isInCompare, toggleCompare, removeFromCompare, isFull, loading }}
    >
      {children}
    </CompareContext.Provider>
  );
}
