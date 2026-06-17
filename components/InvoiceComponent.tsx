'use client';

import { useRef } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface SaleItem {
  _id: string;
  buyerName: string;
  buyernumber: number;
  buyerAddress?: string;
  price: number;
  quantity: number;
  transactionId: string;
  createdAt: string;
  productId?: {
    productName: string;
    imageUrl?: string;
    price: number;
  };
  checkoutby?: {
    name: string;
    email: string;
  };
}

interface Props {
  sales: SaleItem[];
  transactionId: string;
}

export default function Invoice({ sales, transactionId }: Props) {
  const previewRef = useRef<HTMLDivElement>(null);

  if (!sales.length) return null;

  const buyerName = sales[0].buyerName;
  const buyerNumber = sales[0].buyernumber?.toString() ?? '';
  const buyerAddress = sales[0].buyerAddress ?? '';
  const moderatorName = sales[0].checkoutby?.name ?? '—';
  const moderatorEmail = sales[0].checkoutby?.email ?? '—';
  const date = new Date(sales[0].createdAt || Date.now()).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const time = new Date(sales[0].createdAt || Date.now()).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const subtotal = sales.reduce((sum, s) => sum + s.price * s.quantity, 0);
  const itemCount = sales.reduce((sum, s) => sum + s.quantity, 0);

  const downloadPdf = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(22);
    doc.setTextColor(5, 150, 105);
    doc.text('INVOICE', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(107, 114, 128);
    doc.text(`Transaction #${transactionId}`, 14, 30);

    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(`Date: ${date}`, pageWidth - 14, 22, { align: 'right' });
    doc.text(`Time: ${time}`, pageWidth - 14, 28, { align: 'right' });

    doc.setFontSize(11);
    doc.setTextColor(31, 41, 55);
    doc.text('Buyer Details', 14, 44);
    doc.setDrawColor(229, 231, 235);
    doc.line(14, 46, pageWidth - 14, 46);
    doc.setFontSize(10);
    doc.text(`Name: ${buyerName}`, 14, 54);
    doc.text(`Phone: ${buyerNumber}`, pageWidth - 14, 54, { align: 'right' });
    if (buyerAddress) {
      doc.text(`Address: ${buyerAddress}`, 14, 60);
    }

    const moderatorY = buyerAddress ? 74 : 68;

    doc.setFontSize(11);
    doc.setTextColor(31, 41, 55);
    doc.text('Moderator', 14, moderatorY);
    doc.setDrawColor(229, 231, 235);
    doc.line(14, moderatorY + 2, pageWidth - 14, moderatorY + 2);
    doc.setFontSize(10);
    doc.text(`Name: ${moderatorName}`, 14, moderatorY + 10);
    doc.text(`Email: ${moderatorEmail}`, 14, moderatorY + 16);

    const tableStartY = moderatorY + 26;

    const rows = sales.map((s, i) => [
      (i + 1).toString(),
      s.productId?.productName || '—',
      `$${s.price.toFixed(2)}`,
      s.quantity.toString(),
      `$${(s.price * s.quantity).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: tableStartY,
      head: [['#', 'Product', 'Unit Price', 'Qty', 'Subtotal']],
      body: rows,
      theme: 'striped',
      headStyles: {
        fillColor: [75, 85, 99],
        textColor: [255, 255, 255],
        fontSize: 10,
      },
      bodyStyles: {
        fontSize: 9,
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 15 },
        2: { halign: 'center' },
        3: { halign: 'center' },
        4: { halign: 'right' },
      },
      foot: [
        ['', '', '', `${itemCount} items`, `$${subtotal.toFixed(2)}`],
      ],
      footStyles: {
        fillColor: [243, 244, 246],
        textColor: [31, 41, 55],
        fontStyle: 'bold',
        fontSize: 11,
      },
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 180;

    doc.setFontSize(18);
    doc.setTextColor(5, 150, 105);
    doc.text(`$${subtotal.toFixed(2)}`, pageWidth - 14, finalY + 14, { align: 'right' });

    doc.setFontSize(10);
    doc.setTextColor(156, 163, 175);
    doc.text('Thank you for your purchase!', pageWidth / 2, finalY + 30, { align: 'center' });

    doc.save(`invoice-${transactionId}.pdf`);
  };

  return (
    <div>
      <div ref={previewRef} className='bg-white text-gray-900 rounded-md p-6'>
        <div className='flex justify-between mb-6'>
          <div>
            <h1 className='text-2xl font-bold text-emerald-600'>INVOICE</h1>
            <p className='text-sm text-gray-500'>Transaction #{transactionId}</p>
          </div>
          <div className='text-right text-sm text-gray-500'>
            <p>
              <strong className='text-gray-900'>Date:</strong> {date}
            </p>
            <p>
              <strong className='text-gray-900'>Time:</strong> {time}
            </p>
          </div>
        </div>

        <div className='mb-5'>
          <h2 className='text-xs uppercase tracking-wider text-gray-500 border-b pb-1 mb-2'>
            Buyer Details
          </h2>
          <div className='flex gap-12'>
            <div>
              <span className='text-[11px] text-gray-400 uppercase block'>Name</span>
              <span className='text-sm font-medium'>{buyerName}</span>
            </div>
            <div>
              <span className='text-[11px] text-gray-400 uppercase block'>Phone</span>
              <span className='text-sm font-medium'>{buyerNumber}</span>
            </div>
          </div>
          {buyerAddress && (
            <div className='mt-2'>
              <span className='text-[11px] text-gray-400 uppercase block'>Address</span>
              <span className='text-sm font-medium'>{buyerAddress}</span>
            </div>
          )}
        </div>

        <div className='mb-5'>
          <h2 className='text-xs uppercase tracking-wider text-gray-500 border-b pb-1 mb-2'>
            Moderator
          </h2>
          <div className='flex gap-12'>
            <div>
              <span className='text-[11px] text-gray-400 uppercase block'>Name</span>
              <span className='text-sm font-medium'>{moderatorName}</span>
            </div>
            <div>
              <span className='text-[11px] text-gray-400 uppercase block'>Email</span>
              <span className='text-sm font-medium'>{moderatorEmail}</span>
            </div>
          </div>
        </div>

        <div>
          <h2 className='text-xs uppercase tracking-wider text-gray-500 border-b pb-1 mb-2'>
            Items ({itemCount})
          </h2>
          <table className='w-full border-collapse'>
            <thead>
              <tr>
                <th className='text-left py-2 px-2 text-[11px] uppercase text-gray-500 border-b-2 border-gray-200 w-10'>
                  #
                </th>
                <th className='text-left py-2 px-2 text-[11px] uppercase text-gray-500 border-b-2 border-gray-200'>
                  Product
                </th>
                <th className='text-center py-2 px-2 text-[11px] uppercase text-gray-500 border-b-2 border-gray-200'>
                  Unit Price
                </th>
                <th className='text-center py-2 px-2 text-[11px] uppercase text-gray-500 border-b-2 border-gray-200'>
                  Qty
                </th>
                <th className='text-right py-2 px-2 text-[11px] uppercase text-gray-500 border-b-2 border-gray-200'>
                  Subtotal
                </th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s, i) => (
                <tr key={s._id} className='border-b border-gray-100'>
                  <td className='py-2 px-2 text-sm'>{i + 1}</td>
                  <td className='py-2 px-2 text-sm'>{s.productId?.productName || '—'}</td>
                  <td className='py-2 px-2 text-sm text-center'>${s.price.toFixed(2)}</td>
                  <td className='py-2 px-2 text-sm text-center'>{s.quantity}</td>
                  <td className='py-2 px-2 text-sm text-right font-medium'>
                    ${(s.price * s.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className='flex justify-end mt-6'>
          <div className='w-64'>
            <div className='flex justify-between text-lg font-bold text-emerald-600 border-t-2 border-gray-200 pt-3'>
              <span>Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <p className='text-center text-gray-400 text-xs mt-8'>Thank you for your purchase!</p>
      </div>

      <button
        className='btn bg-emerald-600 text-white border-none hover:bg-emerald-700 w-full mt-4'
        onClick={downloadPdf}>
        📄 Download as PDF
      </button>
    </div>
  );
}
