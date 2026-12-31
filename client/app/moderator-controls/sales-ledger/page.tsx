'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import ProductSearchSidebar, { CartItem, Product } from '@/components/ProductSearchSidebar';
import Invoice from '@/components/InvoiceComponent';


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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sales/batch-checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerName,
          buyernumber: buyerNumber,
          buyerAddress,
          items: cart.map((c) => ({
            productId: c.product._id,
            quantity: c.quantity,
            price: c.product.salePrice ?? c.product.basePrice ?? c.product.price ?? 0,
          })),
        }),
      });

      const responseData = await response.json();
      if (responseData.success) {
        setCart([]);
        setBuyerName('');
        setBuyerNumber('');
        setBuyerAddress('');
        setLastTransactionId(responseData.data?.transactionId || '');
        setSuccessMsg('Sale completed successfully!');
      } else {
        setErrorMsg(responseData.message || 'Checkout failed');
      }
    } finally {
      setCheckingOut(false);
    }
  };

  const handleViewInvoice = async () => {
    if (!lastTransactionId) return;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/sales/transaction/${lastTransactionId}`);
    const resData = await res.json();
    if (resData.success && resData.data) {
      setInvoiceSales(resData.data);
    }
  };

  const getPrice = (p: Product) => p.salePrice ?? p.basePrice ?? p.price ?? 0;
  const subtotal = cart.reduce((sum, c) => sum + getPrice(c.product) * c.quantity, 0);
  const itemCount = cart.reduce((sum, c) => sum + c.quantity, 0);

  return (
    <div className='flex gap-5 px-6 py-6 min-h-screen bg-white'>
      <ProductSearchSidebar
        cart={cart}
        onAddToCart={handleAddToCart}
        onRemoveFromCart={handleRemoveFromCart}
        onUpdateQuantity={handleUpdateQuantity}
      />

      <div className='flex-1 max-w-2xl'>
        {/* Page Header */}
        <div className='flex items-center gap-3 mb-6'>
          <div>
            <h2 className='text-gray-900 font-bold text-2xl leading-tight'>Sales Ledger</h2>
            <p className='text-gray-500 text-sm mt-0.5'>Record a sale and generate an invoice</p>
          </div>
          {cart.length > 0 && (
            <span className='ml-2 bg-blue-100 text-blue-700 text-xs font-semibold px-2.5 py-1 rounded-full'>
              {itemCount} {itemCount === 1 ? 'item' : 'items'} in cart
            </span>
          )}
        </div>

        {invoiceSales ? (
          <Invoice sales={invoiceSales} transactionId={lastTransactionId} />
        ) : (
          <div className='bg-white border border-gray-200 rounded-xl shadow-sm'>
            <div className='p-6 border-b border-gray-100'>
              <h3 className='text-gray-900 font-semibold text-base'>Checkout</h3>
              <p className='text-sm text-gray-500 mt-0.5'>
                Fill in the buyer&apos;s details, then review the cart before completing the sale
              </p>
            </div>

            <div className='p-6'>
              <form onSubmit={handleCheckout} className='flex flex-col gap-5'>

                {/* Buyer Details */}
                <div>
                  <p className='text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3'>
                    Buyer Information
                  </p>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-1'>
                        Full Name <span className='text-red-500'>*</span>
                      </label>
                      <input
                        type='text'
                        className='w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors'
                        placeholder='e.g. John Doe'
                        required
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-1'>
                        Phone Number <span className='text-red-500'>*</span>
                      </label>
                      <input
                        type='text'
                        className='w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors'
                        placeholder='e.g. +1 234 567 8900'
                        required
                        value={buyerNumber}
                        onChange={(e) => setBuyerNumber(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className='mt-4'>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                      Delivery Address
                    </label>
                    <textarea
                      className='w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none'
                      placeholder='123 Main Street, City, State (optional)'
                      rows={2}
                      value={buyerAddress}
                      onChange={(e) => setBuyerAddress(e.target.value)}
                    />
                  </div>
                </div>

                {/* Cart Table */}
                <div>
                  <p className='text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3'>
                    Cart Items
                  </p>
                  {cart.length > 0 ? (
                    <div className='border border-gray-200 rounded-lg overflow-hidden'>
                      <table className='w-full text-sm'>
                        <thead>
                          <tr className='bg-gray-50 border-b border-gray-200'>
                            <th className='text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-8'>#</th>
                            <th className='text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider'>Product</th>
                            <th className='text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider'>Price</th>
                            <th className='text-center py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider'>Qty</th>
                            <th className='text-right py-3 px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider'>Subtotal</th>
                            <th className='w-10'></th>
                          </tr>
                        </thead>
                        <tbody>
                          {cart.map((item, idx) => (
                            <tr key={item.product._id} className='border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors'>
                              <td className='py-3 px-3 text-gray-400 text-xs'>{idx + 1}</td>
                              <td className='py-3 px-3 font-medium text-gray-900'>{item.product.name}</td>
                              <td className='py-3 px-3 text-center text-gray-600'>
                                ${getPrice(item.product).toFixed(2)}
                              </td>
                              <td className='py-3 px-3 text-center'>
                                <div className='inline-flex items-center border border-gray-300 rounded-lg overflow-hidden'>
                                  <button
                                    type='button'
                                    className='w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors font-bold'
                                    onClick={() =>
                                      handleUpdateQuantity(item.product._id, item.quantity - 1)
                                    }>
                                    −
                                  </button>
                                  <span className='px-2 text-sm font-semibold text-gray-900 min-w-8 text-center border-x border-gray-300'>
                                    {item.quantity}
                                  </span>
                                  <button
                                    type='button'
                                    className='w-7 h-7 flex items-center justify-center text-gray-600 hover:bg-blue-50 hover:text-blue-600 transition-colors font-bold'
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
                              <td className='py-3 px-3 text-right font-semibold text-green-700'>
                                ${(getPrice(item.product) * item.quantity).toFixed(2)}
                              </td>
                              <td className='py-3 px-3 text-center'>
                                <button
                                  type='button'
                                  className='text-gray-300 hover:text-red-500 transition-colors text-base'
                                  title='Remove item'
                                  onClick={() => handleRemoveFromCart(item.product._id)}>
                                  ✕
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className='bg-gray-50 border-t-2 border-gray-200'>
                            <td colSpan={4} className='py-3 px-3 text-right text-sm text-gray-500 font-medium'>
                              Total ({itemCount} {itemCount === 1 ? 'item' : 'items'})
                            </td>
                            <td className='py-3 px-3 text-right text-base font-bold text-green-700'>
                              ${subtotal.toFixed(2)}
                            </td>
                            <td></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  ) : (
                    <div className='flex flex-col items-center justify-center py-14 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 gap-3'>
                      <svg xmlns='http://www.w3.org/2000/svg' className='h-12 w-12 opacity-40' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={1.5} d='M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z' />
                      </svg>
                      <div className='text-center'>
                        <p className='text-sm font-medium text-gray-500'>Cart is empty</p>
                        <p className='text-xs text-gray-400 mt-0.5'>Search and add products from the left panel</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Success / Error Alerts */}
                {successMsg && (
                  <div className='flex items-center gap-3 bg-green-50 border border-green-200 text-green-800 rounded-lg px-4 py-3'>
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-5 w-5 shrink-0 text-green-600' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' />
                    </svg>
                    <span className='text-sm font-medium'>{successMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div className='flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3'>
                    <svg xmlns='http://www.w3.org/2000/svg' className='h-5 w-5 shrink-0 text-red-600' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' />
                    </svg>
                    <span className='text-sm font-medium'>{errorMsg}</span>
                  </div>
                )}

                {/* Actions */}
                <div className='flex gap-3 pt-1'>
                  <button
                    type='submit'
                    className='flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm'
                    disabled={cart.length === 0 || checkingOut}>
                    {checkingOut ? (
                      <>
                        <svg className='animate-spin h-4 w-4' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24'>
                          <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4'></circle>
                          <path className='opacity-75' fill='currentColor' d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z'></path>
                        </svg>
                        Processing Sale...
                      </>
                    ) : (
                      <>
                        <svg className='h-4 w-4' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                          <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                        </svg>
                        Complete Sale
                      </>
                    )}
                  </button>

                  {lastTransactionId && (
                    <button
                      type='button'
                      className='flex-1 flex items-center justify-center gap-2 border border-blue-600 text-blue-600 hover:bg-blue-50 font-semibold py-2.5 rounded-lg transition-colors text-sm'
                      onClick={handleViewInvoice}>
                      <svg className='h-4 w-4' xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                        <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' />
                      </svg>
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
