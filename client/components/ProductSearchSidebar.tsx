'use client';

import { useRef, useState } from 'react';

export interface Product {
  _id: string;
  name: string;
  basePrice?: number;
  salePrice?: number;
  price?: number; // fallback
  quantity: number;
  imageUrl?: string; // single string for non-variant products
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
        const result = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/inventory/search`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query }),
        });
        const data = await result.json();
        if (data.success && data.data) {
          setSearchResults(data.data);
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

  const getDisplayPrice = (product: Product) => {
    const p = product.salePrice || product.basePrice || product.price || 0;
    return Number(p).toFixed(2);
  };

  const getStock = (product: Product) => product.quantity ?? 0;


  return (
    <div className='w-80 bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col min-h-[calc(100vh-120px)] max-h-[calc(100vh-120px)]'>
      {/* Header */}
      <div className='p-4 border-b border-gray-100'>
        <h3 className='text-gray-900 font-bold text-base mb-1'>Product Search</h3>
        <p className='text-xs text-gray-400 mb-3'>Type a product name to find it</p>
        <div className='relative'>
          <svg className='absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' />
          </svg>
          <input
            className='w-full pl-9 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors'
            type='text'
            placeholder='e.g. Blue T-Shirt...'
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Results */}
      <div className='flex-1 overflow-y-auto'>
        {searchQuery.length < 1 ? (
          <div className='flex flex-col items-center justify-center h-32 text-gray-400 gap-2'>
            <svg className='h-8 w-8 opacity-40' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' />
            </svg>
            <p className='text-xs'>Type to search products</p>
          </div>
        ) : searching ? (
          <div className='flex items-center justify-center h-24 gap-2 text-gray-400 text-sm'>
            <svg className='animate-spin h-4 w-4 text-blue-500' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'>
              <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
              <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z'></path>
            </svg>
            Searching...
          </div>
        ) : searchResults.length < 1 ? (
          <div className='flex flex-col items-center justify-center h-24 text-gray-400 gap-1'>
            <p className='text-sm'>No products found</p>
            <p className='text-xs'>Try a different keyword</p>
          </div>
        ) : (
          searchResults.map((product) => {
            const cartQty = getCartQuantity(product._id);
            const stock = getStock(product);
            return (
              <div key={product._id} className='p-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors'>
                <div className='font-semibold text-gray-900 text-sm leading-tight'>{product.name}</div>
                <div className='flex justify-between items-center mt-2'>
                  <div className='flex items-center gap-3'>
                    <span className='text-[11px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded font-medium'>
                      Stock: {stock}
                    </span>
                    <span className='text-sm text-green-700 font-bold'>${getDisplayPrice(product)}</span>
                  </div>
                  {cartQty > 0 ? (
                    <div className='flex items-center gap-1'>
                      <button
                        className='w-6 h-6 flex items-center justify-center border border-red-200 rounded text-red-600 hover:bg-red-50 text-sm font-bold transition-colors'
                        onClick={() => onUpdateQuantity(product._id, Math.max(0, cartQty - 1))}>
                        −
                      </button>
                      <span className='text-sm text-gray-900 font-bold min-w-6 text-center'>{cartQty}</span>
                      <button
                        className='w-6 h-6 flex items-center justify-center border border-blue-200 rounded text-blue-600 hover:bg-blue-50 text-sm font-bold transition-colors'
                        onClick={() => onUpdateQuantity(product._id, Math.min(stock, cartQty + 1))}>
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      className='text-xs bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1 rounded-lg transition-colors'
                      onClick={() => onAddToCart(product)}>
                      + Add
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className='border-t border-gray-200 bg-gray-50 p-3 rounded-b-xl'>
          <div className='flex items-center justify-between mb-2'>
            <h4 className='text-gray-800 font-bold text-sm'>
              Cart &nbsp;
              <span className='bg-blue-100 text-blue-700 text-xs font-semibold px-1.5 py-0.5 rounded-full'>
                {cart.reduce((sum, c) => sum + c.quantity, 0)}
              </span>
            </h4>
            <span className='text-green-700 text-sm font-bold'>
              ${cart.reduce((sum, c) => sum + (c.product.salePrice || c.product.basePrice || c.product.price || 0) * c.quantity, 0).toFixed(2)}
            </span>
          </div>
          <div className='max-h-36 overflow-y-auto space-y-1'>
            {cart.map((item) => (
              <div
                key={item.product._id}
                className='flex items-center justify-between bg-white border border-gray-100 rounded-lg px-2.5 py-1.5'>
                <div className='flex-1 min-w-0'>
                  <div className='text-gray-800 text-xs font-medium truncate'>{item.product.name}</div>
                  <div className='text-gray-400 text-[10px]'>
                    {item.quantity} × ${(item.product.salePrice || item.product.basePrice || item.product.price || 0).toFixed(2)}
                  </div>
                </div>
                <button
                  className='text-red-400 hover:text-red-600 text-xs ml-2 transition-colors font-bold'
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
