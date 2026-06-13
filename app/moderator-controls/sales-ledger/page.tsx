'use client';

import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import Input from '@/components/Input';
import { useSession } from 'next-auth/react';
import { useRef, useState } from 'react';
import { searchInventoryAction, saleProductAction } from '@/actions/salesActions';

export default function SalesLedger() {
  const { status, data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [price, setPrice] = useState(0);
  const [buyerName, setBuyerName] = useState('');
  const [buyerNumber, setBuyerNumber] = useState('');
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const successRef = useRef<HTMLParagraphElement>(null);
  const failedRef = useRef<HTMLParagraphElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    if (status === 'loading') {
        return <Loader />;
    }
    if (session?.user?.role !== 'admin') {
        return <MsgShower msg={'You are not admin!'} />;
    }

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (query.length < 1) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    timeoutRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchInventoryAction(query);
        setSearchResults(results);
        setShowDropdown(true);
      } catch (error) {
        console.log(error);
      } finally {
        setSearching(false);
      }
    }, 300);
  };

  const selectProduct = (product: any) => {
    setSelectedProduct(product);
    setPrice(product.price);
    setQuantity(1);
    setShowDropdown(false);
    setSearchQuery(product.productName);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (successRef.current) successRef.current.textContent = '';
    if (failedRef.current) failedRef.current.textContent = '';

    if (!selectedProduct) {
      if (failedRef.current) failedRef.current.textContent = 'Please select a product';
      return;
    }

    const response = await saleProductAction({
      buyerName,
      buyernumber: Number(buyerNumber),
      productId: selectedProduct._id,
      quantity: Number(quantity),
      price: Number(price),
    });

    if (response?.success) {
      setSelectedProduct(null);
      setSearchQuery('');
      setBuyerName('');
      setBuyerNumber('');
      setQuantity(1);
      setPrice(0);
      if (successRef.current) successRef.current.textContent = 'Sale completed successfully!';
    } else {
      if (failedRef.current) failedRef.current.textContent = response?.error ?? 'Checkout failed';
    }
  };

  return (
    <div className='grid place-items-center min-h-screen px-4 py-6'>
      <div className='w-full max-w-lg'>
        <h2 className='text-white font-bold text-2xl mb-6 text-center'>Sales Ledger</h2>

        <div className='bg-base-100 shadow-xl p-8 rounded-md flex flex-col gap-4'>
          <div className='relative'>
            <label className='form-control'>
              <div className='label px-0!'>
                <span className='label-text'>Search Product</span>
              </div>
              <input
                className='block bg-slate-700 outline-none rounded-md placeholder:text-sm placeholder:text-[#989DBB] focus:ring-0! focus:border px-4 py-3 w-full'
                type='text'
                placeholder='Type product name...'
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </label>

            {showDropdown && (
              <div className='absolute z-10 w-full bg-slate-700 rounded-md mt-1 max-h-48 overflow-y-auto shadow-lg'>
                {searching ? (
                  <div className='p-3 text-sm'>Searching...</div>
                ) : searchResults.length < 1 ? (
                  <div className='p-3 text-sm'>No products found</div>
                ) : (
                  searchResults.map((product) => (
                    <div
                      key={product._id}
                      className='flex items-center justify-between p-3 hover:bg-slate-600 cursor-pointer border-b border-slate-600 last:border-0'
                      onClick={() => selectProduct(product)}>
                      <div>
                        <div className='font-medium'>{product.productName}</div>
                        <div className='text-xs text-gray-400'>
                          Stock: {product.quantity} | ${product.price}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {selectedProduct && (
            <div className='bg-slate-700 p-4 rounded-md'>
              <div className='font-medium'>{selectedProduct.productName}</div>
              <div className='text-sm text-gray-400'>
                Available Stock:{' '}
                <span className='text-green-400 font-bold'>{selectedProduct.quantity}</span>
              </div>
            </div>
          )}

          <form onSubmit={handleCheckout} className='flex flex-col gap-3'>
            <Input
              nameAttr='buyerName'
              labelAttr='Buyer Name'
              requiredAttr
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
            />
            <Input
              nameAttr='buyerNumber'
              labelAttr='Buyer Phone Number'
              typeAttr='number'
              requiredAttr
              value={buyerNumber}
              onChange={(e) => setBuyerNumber(e.target.value)}
            />
            <div className='flex gap-4'>
              <div className='flex-1'>
                <Input
                  nameAttr='quantity'
                  labelAttr='Quantity'
                  typeAttr='number'
                  requiredAttr
                  value={quantity.toString()}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </div>
              <div className='flex-1'>
                <Input
                  nameAttr='price'
                  labelAttr='Price Per Unit'
                  typeAttr='number'
                  requiredAttr
                  value={price.toString()}
                  onChange={(e) => setPrice(Number(e.target.value))}
                />
              </div>
            </div>
            <div className='bg-slate-700 p-3 rounded-md text-center'>
              <span className='text-lg font-bold text-green-400'>
                Total: ${(quantity * price).toFixed(2)}
              </span>
            </div>
            <div className='self-center mt-2'>
              <button
                type='submit'
                className='btn bg-green-600 text-white text-md border-none hover:bg-green-700'
                disabled={!selectedProduct}>
                Checkout
              </button>
            </div>
          </form>

          <p ref={successRef} className='text-green-600 text-center font-bold text-lg' />
          <p ref={failedRef} className='text-red-600 text-center font-bold text-lg' />
        </div>
      </div>
    </div>
  );
}
