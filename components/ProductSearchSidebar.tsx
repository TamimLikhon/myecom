'use client';

import { useRef, useState } from 'react';
import { apiFetch } from '@/lib/api';

interface Product {
  _id: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

interface Props {
  cart: CartItem[];
  onAddToCart: (product: Product) => void;
  onRemoveFromCart: (productId: string) => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
}

export default function ProductSearchSidebar({
  cart,
  onAddToCart,
  onRemoveFromCart,
  onUpdateQuantity,
}: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (query.length < 1) {
      setSearchResults([]);
      return;
    }

    timeoutRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const result = await apiFetch<Product[]>('/api/inventory/search', { params: { q: query } });
        if (result.success && result.data) {
          setSearchResults(result.data);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setSearching(false);
      }
    }, 300);
  };

  const getCartQuantity = (productId: string) => {
    const item = cart.find((c) => c.product._id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <div className='w-80 bg-base-100 shadow-xl rounded-md flex flex-col min-h-[calc(100vh-120px)] max-h-[calc(100vh-120px)]'>
      <div className='p-4 border-b border-slate-600'>
        <h3 className='text-white font-bold text-lg mb-3'>Product Search</h3>
        <input
          className='block bg-slate-700 outline-none rounded-md placeholder:text-sm placeholder:text-[#989DBB] focus:ring-0! focus:border px-3 py-2.5 w-full text-white'
          type='text'
          placeholder='Search product...'
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      <div className='flex-1 overflow-y-auto'>
        {searchQuery.length < 1 ? (
          <div className='p-4 text-sm text-gray-400'>Type to search products</div>
        ) : searching ? (
          <div className='p-4 text-sm text-gray-400'>Searching...</div>
        ) : searchResults.length < 1 ? (
          <div className='p-4 text-sm text-gray-400'>No products found</div>
        ) : (
          searchResults.map((product) => {
            const cartQty = getCartQuantity(product._id);
            return (
              <div
                key={product._id}
                className='p-3 border-b border-slate-600 last:border-0 hover:bg-slate-600 transition-colors'>
                <div className='font-medium text-white text-sm'>{product.productName}</div>
                <div className='flex justify-between items-center mt-1'>
                  <div>
                    <span className='text-xs text-gray-400'>Stock: {product.quantity}</span>
                    <span className='text-xs text-green-400 font-bold ml-3'>${product.price}</span>
                  </div>
                  {cartQty > 0 ? (
                    <div className='flex items-center gap-1'>
                      <button
                        className='btn btn-xs bg-red-700 text-white border-none hover:bg-red-600'
                        onClick={() =>
                          onUpdateQuantity(product._id, Math.max(0, cartQty - 1))
                        }>
                        -
                      </button>
                      <span className='text-xs text-white font-bold min-w-5 text-center'>
                        {cartQty}
                      </span>
                      <button
                        className='btn btn-xs bg-green-700 text-white border-none hover:bg-green-600'
                        onClick={() =>
                          onUpdateQuantity(product._id, Math.min(product.quantity, cartQty + 1))
                        }>
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      className='btn btn-xs bg-blue-600 text-white border-none hover:bg-blue-500'
                      onClick={() => onAddToCart(product)}>
                      Add
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {cart.length > 0 && (
        <div className='border-t border-slate-600 p-3'>
          <div className='flex items-center justify-between mb-2'>
            <h4 className='text-white font-bold text-sm'>
              Cart ({cart.reduce((sum, c) => sum + c.quantity, 0)})
            </h4>
            <span className='text-green-400 text-xs font-bold'>
              ${cart.reduce((sum, c) => sum + c.product.price * c.quantity, 0).toFixed(2)}
            </span>
          </div>
          <div className='max-h-36 overflow-y-auto space-y-1'>
            {cart.map((item) => (
              <div
                key={item.product._id}
                className='flex items-center justify-between bg-slate-700 rounded p-1.5'>
                <div className='flex-1 min-w-0'>
                  <div className='text-white text-xs truncate'>{item.product.productName}</div>
                  <div className='text-gray-400 text-[10px]'>
                    {item.quantity} × ${item.product.price}
                  </div>
                </div>
                <button
                  className='text-red-500 hover:text-red-400 text-xs ml-2'
                  onClick={() => onRemoveFromCart(item.product._id)}>
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
