'use client';

import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { fetchAllInventoryAction } from '@/actions/inventoryActions';

export default function ModeratorInventory() {
  const { status, data: session } = useSession();
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await fetchAllInventoryAction();
        setInventory(data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

    if (status === 'loading') {
      return <Loader />;
    }
    if (session?.user?.role !== 'moderator') {
      return <MsgShower msg={'You are not moderator!'} />;
    }

  return (
    <div className='px-4 py-6'>
      <h2 className='font-bold text-2xl text-white mb-6'>Inventory</h2>

      {inventory.length < 1 ? (
        <MsgShower msg={'No products in inventory'} />
      ) : (
        <div className='overflow-x-auto'>
          <table className='table w-full'>
            <thead>
              <tr className='text-white'>
                <th>Image</th>
                <th>Product Name</th>
                <th>Price</th>
                <th>Stock</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item._id} className='hover'>
                  <td>
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.productName}
                        width={48}
                        height={48}
                        className='rounded w-12 h-12 object-cover'
                      />
                    )}
                  </td>
                  <td className='font-medium'>{item.productName}</td>
                  <td>${item.price}</td>
                  <td>
                    <span
                      className={`badge ${
                        item.quantity > 0 ? 'badge-success' : 'badge-error'
                      }`}>
                      {item.quantity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
