'use client';

import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import Input from '@/components/Input';
import FileInput from '@/components/FileInput';
import Textarea from '@/components/Textarea';
import SubmitButton from '@/components/SubmitButton';
import TipTap from '@/components/TipTap';
import { useSession } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { FaBox, FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaChevronDown } from 'react-icons/fa';
import { fetchAllCategoryAction } from '@/actions/categoryActions';
import { fetchSubcategoriesByCategoryAction } from '@/actions/subcategoryActions';
import {
  createInventoryAction,
  fetchAllInventoryAction,
  updateInventoryAction,
  deleteInventoryAction,
} from '@/actions/inventoryActions';

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
  categoryId: string;
}

export default function InventoryPage() {
  const { status, data: session } = useSession();
  const [inventory, setInventory] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [addSubcategories, setAddSubcategories] = useState<Subcategory[]>([]);
  const [editSubcategories, setEditSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState({
    productName: '',
    shortDescription: '',
    description: '',
    quantity: 0,
    price: 0,
    category: '',
    subcategory: '',
  });
  const [editContent, setEditContent] = useState('');
  const [addContent, setAddContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const failedRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [invData, catData] = await Promise.all([
          fetchAllInventoryAction(),
          fetchAllCategoryAction(),
        ]);
        setInventory(invData);
        setCategories(catData);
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

  const handleAddCategoryChange = async (categoryId: string) => {
    if (categoryId) {
      const subs = await fetchSubcategoriesByCategoryAction(categoryId);
      setAddSubcategories(subs);
    } else {
      setAddSubcategories([]);
    }
  };

  const handleEditCategoryChange = async (categoryId: string) => {
    setEditData((prev) => ({ ...prev, category: categoryId, subcategory: '' }));
    if (categoryId) {
      const subs = await fetchSubcategoriesByCategoryAction(categoryId);
      setEditSubcategories(subs);
    } else {
      setEditSubcategories([]);
    }
  };

  const startEditing = async (item: any) => {
    const categoryId = item.category?._id || item.category || '';
    const subcategoryId = item.subcategory?._id || item.subcategory || '';
    setEditingId(item._id);
    setEditData({
      productName: item.productName,
      shortDescription: item.shortDescription || '',
      description: item.description || '',
      quantity: item.quantity,
      price: item.price,
      category: categoryId,
      subcategory: subcategoryId,
    });
    setEditContent(item.description || '');
    if (categoryId) {
      const subs = await fetchSubcategoriesByCategoryAction(categoryId);
      setEditSubcategories(subs);
    } else {
      setEditSubcategories([]);
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditData({ productName: '', shortDescription: '', description: '', quantity: 0, price: 0, category: '', subcategory: '' });
    setEditContent('');
    setSelectedFile(null);
    setEditSubcategories([]);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (successRef.current) successRef.current.textContent = '';
    if (failedRef.current) failedRef.current.textContent = '';

    const response = await updateInventoryAction(editingId, {
      productName: editData.productName,
      shortDescription: editData.shortDescription,
      description: editContent,
      quantity: Number(editData.quantity),
      price: Number(editData.price),
      category: editData.category,
      subcategory: editData.subcategory,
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

  const categoryName = (item: any) => item.category?.name || item.category || '—';
  const subcategoryName = (item: any) => item.subcategory?.name || item.subcategory || '—';

  const inputClasses = 'w-full rounded-xl bg-base-300/50 border border-base-content/10 px-4 py-3 text-sm placeholder:text-base-content/40 focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 outline-none';
  const selectClasses = 'select rounded-xl bg-base-300/50 border border-base-content/10 text-sm focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 w-full';

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10">
            <FaBox className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-2xl text-white">Inventory</h2>
            <p className="text-sm text-base-content/60 mt-0.5">Manage your product inventory</p>
          </div>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setAddContent('');
            setAddSubcategories([]);
          }}
          className="btn btn-primary rounded-xl gap-2 px-6 h-12 min-h-0 font-medium text-sm shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all duration-200">
          {showForm ? (
            <>
              <FaTimes className="w-4 h-4" /> Cancel
            </>
          ) : (
            <>
              <FaPlus className="w-4 h-4" /> Add Product
            </>
          )}
        </button>
      </div>

      {/* Add Product Form */}
      {showForm && (
        <div className="card bg-base-100 border border-base-content/10 shadow-xl rounded-2xl overflow-hidden">
          <div className="card-body p-0">
            <div className="flex items-center gap-3 px-6 py-4 border-b border-base-content/10 bg-base-200/50">
              <div className="p-1.5 rounded-lg bg-success/10">
                <FaPlus className="w-4 h-4 text-success" />
              </div>
              <h3 className="font-semibold text-white text-lg">Add New Product</h3>
            </div>

            <form
              ref={formRef}
              action={async (formData) => {
                if (successRef.current) successRef.current.textContent = '';
                if (failedRef.current) failedRef.current.textContent = '';

                formData.append('description', addContent);

                const response = await createInventoryAction(formData);
                if (response?.success) {
                  formRef.current?.reset();
                  setSelectedFile(null);
                  setAddContent('');
                  setAddSubcategories([]);
                  setShowForm(false);
                  if (successRef.current) successRef.current.textContent = 'Product added!';
                  const data = await fetchAllInventoryAction();
                  setInventory(data);
                } else {
                  if (failedRef.current) failedRef.current.textContent = response?.error ?? '';
                }
              }}
              className="p-6 space-y-5">
              {/* Row 1: Product Name + Short Description */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Product Name <span className="text-error">*</span></span>
                  <input
                    name="productName"
                    required
                    className={inputClasses}
                    placeholder="Enter product name"
                  />
                </label>
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Short Description <span className="text-error">*</span></span>
                  <textarea
                    name="shortDescription"
                    required
                    className={`${inputClasses} resize-none`}
                    placeholder="Brief summary shown on product cards"
                    rows={1}
                  />
                </label>
              </div>

              {/* Row 2: Price + Quantity + Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Price <span className="text-error">*</span></span>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 text-sm">$</span>
                    <input
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      className={`${inputClasses} pl-8`}
                      placeholder="0.00"
                    />
                  </div>
                </label>
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Quantity <span className="text-error">*</span></span>
                  <input
                    name="quantity"
                    type="number"
                    min="0"
                    required
                    className={inputClasses}
                    placeholder="0"
                  />
                </label>
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Category <span className="text-error">*</span></span>
                  <select
                    name="category"
                    required
                    className={selectClasses}
                    defaultValue=""
                    onChange={(e) => handleAddCategoryChange(e.target.value)}>
                    <option value="" disabled>Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Row 3: Subcategory + Image */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Subcategory</span>
                  <select
                    name="subcategory"
                    className={selectClasses}
                    defaultValue=""
                    disabled={addSubcategories.length === 0}>
                    <option value="">None</option>
                    {addSubcategories.map((sub) => (
                      <option key={sub._id} value={sub._id}>{sub.name}</option>
                    ))}
                  </select>
                </label>
                <div>
                  <span className="text-sm font-medium text-base-content/80 block mb-2">Product Image</span>
                  <FileInput
                    nameAttr="imageUrl"
                    requiredAttr={false}
                    selectedFile={selectedFile}
                    setSelectedFile={setSelectedFile}
                  />
                </div>
              </div>

              {/* Full Description (TipTap) */}
              <div>
                <span className="text-sm font-medium text-base-content/80 block mb-2">Full Description</span>
                <TipTap content={addContent} onChange={setAddContent} description="Full product description" />
              </div>

              <div className="flex justify-end pt-2">
                <SubmitButton />
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Status Messages */}
      <p ref={successRef} className="text-center font-medium text-success/90" />
      <p ref={failedRef} className="text-center font-medium text-error/90" />

      {/* Inventory Table */}
      {inventory.length < 1 ? (
        <div className="card bg-base-100 border border-base-content/10 rounded-2xl shadow-sm">
          <div className="card-body py-16">
            <MsgShower msg={'No products in inventory'} />
          </div>
        </div>
      ) : (
        <div className="card bg-base-100 border border-base-content/10 shadow-xl rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-6 py-4 border-b border-base-content/10 bg-base-200/50">
            <span className="text-sm font-semibold text-base-content/80">
              {inventory.length} product{inventory.length !== 1 ? 's' : ''}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="table table-zebra w-full">
              <thead>
                <tr className="border-b border-base-content/10">
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4">Image</th>
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4">Product Name</th>
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4 hidden md:table-cell">Category</th>
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4 hidden lg:table-cell">Subcategory</th>
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4">Price</th>
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4">Qty</th>
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => (
                  <tr key={item._id} className="border-b border-base-content/5">
                    {editingId === item._id ? (
                      <>
                        <td className="py-3">
                          {item.imageUrl && (
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden ring-1 ring-base-content/10">
                              <Image
                                src={item.imageUrl}
                                alt={item.productName}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                        </td>
                        <td className="py-3">
                          <input
                            className="input input-bordered input-sm rounded-lg w-full bg-base-200"
                            value={editData.productName}
                            onChange={(e) => setEditData({ ...editData, productName: e.target.value })}
                          />
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <select
                            className="select select-bordered select-sm rounded-lg w-full bg-base-200"
                            value={editData.category}
                            onChange={(e) => handleEditCategoryChange(e.target.value)}>
                            {categories.map((cat) => (
                              <option key={cat._id} value={cat._id}>{cat.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 hidden lg:table-cell">
                          <select
                            className="select select-bordered select-sm rounded-lg w-full bg-base-200"
                            value={editData.subcategory}
                            disabled={editSubcategories.length === 0}
                            onChange={(e) => setEditData({ ...editData, subcategory: e.target.value })}>
                            <option value="">None</option>
                            {editSubcategories.map((sub) => (
                              <option key={sub._id} value={sub._id}>{sub.name}</option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3">
                          <input
                            className="input input-bordered input-sm rounded-lg w-24 bg-base-200"
                            type="number"
                            step="0.01"
                            value={editData.price}
                            onChange={(e) => setEditData({ ...editData, price: Number(e.target.value) })}
                          />
                        </td>
                        <td className="py-3">
                          <input
                            className="input input-bordered input-sm rounded-lg w-20 bg-base-200"
                            type="number"
                            value={editData.quantity}
                            onChange={(e) => setEditData({ ...editData, quantity: Number(e.target.value) })}
                          />
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1.5">
                            <button className="btn btn-sm btn-success rounded-lg gap-1.5" onClick={handleUpdate}>
                              <FaSave className="w-3 h-3" /> Save
                            </button>
                            <button className="btn btn-sm btn-ghost rounded-lg" onClick={cancelEditing}>
                              <FaTimes className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden ring-1 ring-base-content/10 bg-base-300">
                            {item.imageUrl ? (
                              <Image
                                src={item.imageUrl}
                                alt={item.productName}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex items-center justify-center w-full h-full">
                                <FaBox className="w-5 h-5 text-base-content/30" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="font-medium text-sm text-base-content">{item.productName}</span>
                        </td>
                        <td className="py-3 hidden md:table-cell">
                          <span className="badge badge-ghost rounded-lg text-xs font-medium">{categoryName(item)}</span>
                        </td>
                        <td className="py-3 hidden lg:table-cell">
                          <span className="text-sm text-base-content/70">{subcategoryName(item)}</span>
                        </td>
                        <td className="py-3">
                          <span className="font-semibold text-sm text-success">${Number(item.price).toFixed(2)}</span>
                        </td>
                        <td className="py-3">
                          <span className={`badge rounded-lg text-xs font-semibold ${
                            Number(item.quantity) > 10
                              ? 'badge-success'
                              : Number(item.quantity) > 0
                                ? 'badge-warning'
                                : 'badge-error'
                          }`}>
                            {item.quantity > 0 ? item.quantity : 'Out'}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1.5">
                            <button
                              className="btn btn-sm btn-primary btn-outline rounded-lg gap-1.5"
                              onClick={() => startEditing(item)}>
                              <FaEdit className="w-3 h-3" /> Edit
                            </button>
                            <button
                              className="btn btn-sm btn-error btn-outline rounded-lg"
                              onClick={() => handleDelete(item._id)}>
                              <FaTrash className="w-3 h-3" />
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
        </div>
      )}
    </div>
  );
}
