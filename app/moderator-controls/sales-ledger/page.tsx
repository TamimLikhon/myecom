'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import ProductSearchSidebar, { CartItem } from '@/components/ProductSearchSidebar';
import Invoice from '@/components/InvoiceComponent';
import { apiFetch } from '@/lib/api';

interface Product {
  _id: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export default function SalesLedger() {
  const { status, data: session } = useSession();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [buyerName, setBuyerName] = useState('');
  const [buyerNumber, setBuyerNumber] = useState('');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [checkingOut, setCheckingOut] = useState(false);
  const [invoiceSales, setInvoiceSales] = useState<any[] | null>(null);
  const [lastTransactionId, setLastTransactionId] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setSuccessMsg('');
    setErrorMsg('');
  }, [cart]);

  if (status === 'loading') {
    return <Loader />;
  }
  if (session?.user?.role !== 'moderator') {
    return <MsgShower msg={'You are not authorized'} />;
  }

  const clearMessages = () => {
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleAddToCart = (product: Product) => {
    clearMessages();
    setLastTransactionId('');
    setInvoiceSales(null);
    setCart((prev) => {
      const existing = prev.find((c) => c.product._id === product._id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map((c) =>
          c.product._id === product._id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.product._id !== productId));
  };

  const handleUpdateQuantity = (productId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.product._id === productId ? { ...c, quantity: newQty } : c))
    );
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg('Please add products to the cart');
      return;
    }

    setCheckingOut(true);
    try {
      const response = await apiFetch<{ transactionId: string }>('/api/sales/batch-checkout', {
        method: 'POST',
        body: JSON.stringify({
          buyerName,
          buyernumber: buyerNumber,
          buyerAddress,
          items: cart.map((c) => ({
            productId: c.product._id,
            quantity: c.quantity,
            price: c.product.price,
          })),
        }),
      });

      if (response.success) {
        setCart([]);
        setBuyerName('');
        setBuyerNumber('');
        setBuyerAddress('');
        setLastTransactionId(response.data?.transactionId || '');
        setSuccessMsg('Sale completed successfully!');
      } else {
        setErrorMsg(response.message || 'Checkout failed');
      }
    } finally {
      setCheckingOut(false);
    }
  };

  const handleViewInvoice = async () => {
    if (!lastTransactionId) return;
    const res = await apiFetch<any[]>(`/api/sales/transaction/${lastTransactionId}`);
    if (res.success && res.data) {
      setInvoiceSales(res.data);
    }
  };

  const subtotal = cart.reduce((sum, c) => sum + c.product.price * c.quantity, 0);
  const itemCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <div className='flex gap-4 px-4 py-6 min-h-screen'>
      <ProductSearchSidebar
        cart={cart}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onUpdateQuantity={handleUpdateQuantity}
      />

      <div className='flex-1 max-w-2xl mx-auto'>
        <div className='flex items-center gap-3 mb-6'>
          <h2 className='text-white font-bold text-2xl'>Sales Ledger</h2>
          {cart.length > 0 && (
            <span className='badge badge-accent badge-lg'>{itemCount} items</span>
          )}
        </div>

        {invoiceSales ? (
          <Invoice sales={invoiceSales} transactionId={lastTransactionId} />
        ) : (
          <div className='card bg-base-100 shadow-xl'>
            <div className='card-body p-6'>
              <h3 className='card-title text-white text-lg mb-1'>Checkout</h3>
              <p className='text-sm text-gray-400 -mt-2 mb-4'>
                Enter buyer details and review cart items below
              </p>

              <form onSubmit={handleCheckout} className='flex flex-col gap-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <label className='form-control'>
                    <div className='label'>
                      <span className='label-text'>Buyer Name</span>
                    </div>
                    <input
                      type='text'
                      className='input input-bordered bg-slate-700 text-white w-full'
                      placeholder='John Doe'
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                    />
                  </label>
                  <label className='form-control'>
                    <div className='label'>
                      <span className='label-text'>Buyer Phone</span>
                    </div>
                    <input
                      type='text'
                      className='input input-bordered bg-slate-700 text-white w-full'
                      placeholder='+1234567890'
                      required
                      value={buyerNumber}
                      onChange={(e) => setBuyerNumber(e.target.value)}
                    />
                  </label>
                </div>

                <label className='form-control'>
                  <div className='label'>
                    <span className='label-text'>Buyer Address</span>
                  </div>
                  <textarea
                    className='textarea textarea-bordered bg-slate-700 text-white w-full'
                    placeholder='123 Main St, City, State'
                    rows={2}
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                  />
                </label>

                {cart.length > 0 ? (
                  <div className='bg-base-200 rounded-lg overflow-hidden'>
                    <table className='table table-zebra table-sm'>
                      <thead>
                        <tr>
                          <th className='w-8'></th>
                          <th>Product</th>
                          <th className='text-center'>Price</th>
                          <th className='text-center'>Qty</th>
                          <th className='text-right'>Subtotal</th>
                          <th className='w-10'></th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart.map((item, idx) => (
                          <tr key={item.product._id} className='hover'>
                            <td className='text-gray-500 text-xs'>{idx + 1}</td>
                            <td className='font-medium'>{item.product.productName}</td>
                            <td className='text-success text-center'>
                              ${item.product.price.toFixed(2)}
                            </td>
                            <td className='text-center'>
                              <div className='join'>
                                <button
                                  type='button'
                                  className='join-item btn btn-xs btn-outline'
                                  onClick={() =>
                                    handleUpdateQuantity(item.product._id, item.quantity - 1)
                                  }>
                                  −
                                </button>
                                <span className='join-item btn btn-xs no-animation cursor-default min-w-10'>
                                  {item.quantity}
                                </span>
                                <button
                                  type='button'
                                  className='join-item btn btn-xs btn-outline'
                                  onClick={() =>
                                    handleUpdateQuantity(
                                      item.product._id,
                                      Math.min(item.product.quantity, item.quantity + 1)
                                    )
                                  }>
                                  +
                                </button>
                              </div>
                            </td>
                            <td className='text-success text-right font-semibold'>
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </td>
                            <td>
                              <button
                                type='button'
                                className='btn btn-ghost btn-xs text-error'
                                onClick={() => handleRemoveFromCart(item.product._id)}>
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className='border-t-2 border-base-300'>
                          <td colSpan={4} className='text-right text-sm text-gray-400'>
                            {itemCount} {itemCount === 1 ? 'item' : 'items'}
                          </td>
                          <td className='text-success text-right font-bold text-base'>
                            ${subtotal.toFixed(2)}
                          </td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className='flex flex-col items-center justify-center py-12 bg-base-200 rounded-lg text-gray-400 gap-2'>
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-12 w-12 opacity-30' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z' />
                    </svg>
                    <p className='text-sm'>Search and add products from the sidebar</p>
                  </div>
                )}

                {successMsg && (
                  <div className='alert alert-success'>
                    <svg xmlns='http://www.w3.org/2000/svg' className='stroke-current shrink-0 h-6 w-6' fill='none' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' />
                    </svg>
                    <span>{successMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div className='alert alert-error'>
                    <svg xmlns='http://www.w3.org/2000/svg' className='stroke-current shrink-0 h-6 w-6' fill='none' viewBox='0 0 24 24'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z' />
                    </svg>
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className='flex gap-3'>
                  <button
                    type='submit'
                    className='btn btn-success flex-1'
                    disabled={cart.length === 0 || checkingOut}>
                    {checkingOut ? (
                      <>
                        <span className='loading loading-spinner loading-xs'></span>
                        Processing...
                      </>
                    ) : (
                      'Checkout'
                    )}
                  </button>

                  {lastTransactionId && (
                    <button
                      type='button'
                      className='btn btn-info flex-1'
                      onClick={handleViewInvoice}>
                      View Invoice
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
