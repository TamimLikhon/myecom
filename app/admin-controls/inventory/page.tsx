'use client';

import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import Input from '@/components/Input';
import FileInput from '@/components/FileInput';
import SubmitButton from '@/components/SubmitButton';
import { useSession } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  createInventoryAction,
  fetchAllInventoryAction,
  updateInventoryAction,
  deleteInventoryAction,
} from '@/actions/inventoryActions';

export default function InventoryPage() {
  const { status, data: session } = useSession();
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({ productName: '', quantity: 0, price: 0 });
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const failedRef = useRef<HTMLParagraphElement>(null);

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
  if (session?.user?.role !== 'admin') {
    return <MsgShower msg={'You are not admin!'} />;
  }
  const startEditing = (item: any) => {
    setEditingId(item._id);
    setEditData({ productName: item.productName, quantity: item.quantity, price: item.price });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditData({ productName: '', quantity: 0, price: 0 });
    setSelectedFile(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (successRef.current) successRef.current.textContent = '';
    if (failedRef.current) failedRef.current.textContent = '';

    const response = await updateInventoryAction(editingId, {
      productName: editData.productName,
      quantity: Number(editData.quantity),
      price: Number(editData.price),
      imageUrl: '',
    });

    if (response) {
      setInventory((prev) =>
        prev.map((item) => (item._id === editingId ? response : item))
      );
      cancelEditing();
      if (successRef.current) successRef.current.textContent = 'Updated successfully!';
    }
  };

  const handleDelete = async (id: string) => {
    const data = await deleteInventoryAction(id);
    if (data?.success) {
      setInventory((prev) => prev.filter((item) => item._id !== id));
      if (successRef.current) successRef.current.textContent = 'Deleted successfully!';
    } else {
      if (failedRef.current) failedRef.current.textContent = data?.error ?? 'Delete failed';
    }
  };

  return (
    <div className='px-4 py-6'>
      <div className='flex flex-wrap items-center justify-between mb-6'>
        <h2 className='font-bold text-2xl text-white'>Inventory</h2>
        <button
          className='bg-primary h-12 w-36 rounded-md'
          onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {showForm && (
        <form
          ref={formRef}
          action={async (formData) => {
            if (successRef.current) successRef.current.textContent = '';
            if (failedRef.current) failedRef.current.textContent = '';
            const response = await createInventoryAction(formData);
            if (response?.success) {
              formRef.current?.reset();
              setSelectedFile(null);
              setShowForm(false);
              if (successRef.current) successRef.current.textContent = 'Product added!';
              const data = await fetchAllInventoryAction();
              setInventory(data);
            } else {
              if (failedRef.current) failedRef.current.textContent = response?.error ?? '';
            }
          }}
          className='bg-base-100 shadow-xl p-6 rounded-md flex flex-col gap-3 mb-6'>
          <h3 className='text-white font-bold text-lg'>Add New Product</h3>
          <Input nameAttr='productName' labelAttr='Product Name' requiredAttr />
          <div className='flex gap-4'>
            <div className='flex-1'>
              <Input nameAttr='price' labelAttr='Price' typeAttr='number' requiredAttr />
            </div>
            <div className='flex-1'>
              <Input nameAttr='quantity' labelAttr='Quantity' typeAttr='number' requiredAttr />
            </div>
          </div>
          <FileInput
            nameAttr='imageUrl'
            requiredAttr={false}
            selectedFile={selectedFile}
            setSelectedFile={setSelectedFile}
          />
          <div className='self-center mt-2'>
            <SubmitButton />
          </div>
        </form>
      )}

      <p ref={successRef} className='text-green-600 text-center font-bold text-lg' />
      <p ref={failedRef} className='text-red-600 text-center font-bold text-lg' />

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
                <th>Quantity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item._id} className='hover'>
                  {editingId === item._id ? (
                    <>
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
                      <td>
                        <input
                          className='input input-bordered input-sm w-full'
                          value={editData.productName}
                          onChange={(e) =>
                            setEditData({ ...editData, productName: e.target.value })
                          }
                        />
                      </td>
                      <td>
                        <input
                          className='input input-bordered input-sm w-24'
                          type='number'
                          value={editData.price}
                          onChange={(e) =>
                            setEditData({ ...editData, price: Number(e.target.value) })
                          }
                        />
                      </td>
                      <td>
                        <input
                          className='input input-bordered input-sm w-24'
                          type='number'
                          value={editData.quantity}
                          onChange={(e) =>
                            setEditData({ ...editData, quantity: Number(e.target.value) })
                          }
                        />
                      </td>
                      <td>
                        <div className='flex gap-2'>
                          <button className='btn btn-sm btn-success' onClick={handleUpdate}>
                            Save
                          </button>
                          <button className='btn btn-sm btn-ghost' onClick={cancelEditing}>
                            Cancel
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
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
                      <td>
                        <div className='flex gap-2'>
                          <button
                            className='btn btn-sm btn-primary'
                            onClick={() => startEditing(item)}>
                            Update
                          </button>
                          <button
                            className='btn btn-sm btn-error'
                            onClick={() => handleDelete(item._id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
