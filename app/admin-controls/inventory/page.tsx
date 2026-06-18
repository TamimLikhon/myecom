'use client';

import React, { useRef, useState, useEffect } from 'react';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import FileInput from '@/components/FileInput';
import SubmitButton from '@/components/SubmitButton';
import TipTap from '@/components/TipTap';
import SpecificationsEditor from '@/components/SpecificationsEditor';
import VariantEditor from '@/components/VariantEditor';
import type { VariantEntry } from '@/components/VariantEditor';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import {
  FaBox, FaPlus, FaEdit, FaTrash, FaTimes, FaChevronDown, FaChevronUp,
} from 'react-icons/fa';
import { fetchAllCategoryAction } from '@/actions/categoryActions';
import { fetchSubcategoriesByCategoryAction } from '@/actions/subcategoryActions';
import {
  createInventoryAction,
  fetchAllInventoryAction,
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
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [addContent, setAddContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [specifications, setSpecifications] = useState<{ name: string; value: string }[]>([]);
  const [hasVariants, setHasVariants] = useState(false);
  const [variantRows, setVariantRows] = useState<VariantEntry[]>([]);

  const [expandedVariants, setExpandedVariants] = useState<Record<string, boolean>>({});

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

  const refreshInventory = async () => {
    try {
      const data = await fetchAllInventoryAction();
      setInventory(data);
    } catch (e) {
      console.log(e);
    }
  };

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

  const toggleVariants = (productId: string) => {
    setExpandedVariants((prev) => ({ ...prev, [productId]: !prev[productId] }));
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
            setSpecifications([]);
            setHasVariants(false);
            setVariantRows([]);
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
                formData.append('specifications', JSON.stringify(specifications));
                formData.append('variantstatus', String(hasVariants));

                if (hasVariants) {
                  formData.append('variantCount', String(variantRows.length));
                  variantRows.forEach((row, i) => {
                    formData.append(`variantName_${i}`, row.name);
                    formData.append(`variantColor_${i}`, row.color);
                    formData.append(`variantStorage_${i}`, row.storage);
                    formData.append(`variantPrice_${i}`, String(row.price));
                    formData.append(`variantQty_${i}`, String(row.quantity));
                    formData.append(`variantMsg_${i}`, row.message);
                    if (row.imageFile) {
                      formData.append(`variantImage_${i}`, row.imageFile);
                    }
                  });
                }

                const response = await createInventoryAction(formData);
                if (response?.success) {
                  formRef.current?.reset();
                  setSelectedFile(null);
                  setAddContent('');
                  setAddSubcategories([]);
                  setSpecifications([]);
                  setHasVariants(false);
                  setVariantRows([]);
                  setShowForm(false);
                  if (successRef.current) successRef.current.textContent = 'Product added!';
                  await refreshInventory();
                } else {
                  if (failedRef.current) failedRef.current.textContent = response?.error ?? '';
                }
              }}
              className="p-6 space-y-5">
              {/* Row 1: Product Name */}
              <div className={`grid grid-cols-1 ${hasVariants ? '' : 'lg:grid-cols-2'} gap-5`}>
                <label className={`form-control gap-2 ${hasVariants ? 'lg:col-span-2' : ''}`}>
                  <span className="text-sm font-medium text-base-content/80">Product Name <span className="text-error">*</span></span>
                  <input name="productName" required className={inputClasses} placeholder="Enter product name" />
                </label>
                {!hasVariants && (
                  <label className="form-control gap-2">
                    <span className="text-sm font-medium text-base-content/80">Product Image</span>
                    <FileInput nameAttr="imageUrl" requiredAttr={false} selectedFile={selectedFile} setSelectedFile={setSelectedFile} />
                  </label>
                )}
              </div>

              {/* Row 2: Category + Subcategory */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Category <span className="text-error">*</span></span>
                  <select name="category" required className={selectClasses} defaultValue="" onChange={(e) => handleAddCategoryChange(e.target.value)}>
                    <option value="" disabled>Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </label>
                <label className="form-control gap-2">
                  <span className="text-sm font-medium text-base-content/80">Subcategory</span>
                  <select name="subcategory" className={selectClasses} defaultValue="" disabled={addSubcategories.length === 0}>
                    <option value="">None</option>
                    {addSubcategories.map((sub) => (
                      <option key={sub._id} value={sub._id}>{sub.name}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Price & Quantity — only show when no variants */}
              {!hasVariants && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="form-control gap-2">
                    <span className="text-sm font-medium text-base-content/80">Price <span className="text-error">*</span></span>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 text-sm">$</span>
                      <input name="price" type="number" step="0.01" min="0" required className={`${inputClasses} pl-8`} placeholder="0.00" />
                    </div>
                  </label>
                  <label className="form-control gap-2">
                    <span className="text-sm font-medium text-base-content/80">Quantity <span className="text-error">*</span></span>
                    <input name="quantity" type="number" min="0" required className={inputClasses} placeholder="0" />
                  </label>
                </div>
              )}

              {/* Variant Toggle */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm"
                  checked={hasVariants}
                  onChange={(e) => {
                    setHasVariants(e.target.checked);
                    if (!e.target.checked) setVariantRows([]);
                  }}
                />
                <span className="text-sm text-base-content/70">
                  Has variants <span className="text-base-content/40">(colors, storage, different prices)</span>
                </span>
              </label>

              {/* Variants Section */}
              {hasVariants && (
                <VariantEditor variants={variantRows} onChange={setVariantRows} />
              )}

              {/* Specifications */}
              <div>
                <span className="text-sm font-medium text-base-content/80 block mb-3">Specifications</span>
                <SpecificationsEditor specs={specifications} onChange={setSpecifications} />
              </div>

              {/* Full Description */}
              <div>
                <span className="text-sm font-medium text-base-content/80 block mb-2">Description</span>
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
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4">Type</th>
                  <th className="text-xs font-semibold uppercase tracking-wider text-base-content/50 py-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map((item) => {
                  const isExpanded = !!expandedVariants[item._id];
                  const variantList = item.variants || [];
                  const hasVariantList = item.variantstatus && variantList.length > 0;

                  const totalVariantQty = variantList.reduce((sum: number, v: any) => sum + (v.quantity || 0), 0);
                  const minVariantPrice = variantList.length > 0
                    ? Math.min(...variantList.map((v: any) => v.price || 0))
                    : 0;
                  const maxVariantPrice = variantList.length > 0
                    ? Math.max(...variantList.map((v: any) => v.price || 0))
                    : 0;

                  const displayQty = hasVariantList ? totalVariantQty : item.quantity;

                  const renderPrice = () => {
                    if (hasVariantList && variantList.length > 0) {
                      if (minVariantPrice === maxVariantPrice) {
                        return <span className="font-semibold text-sm text-success">${minVariantPrice.toFixed(2)}</span>;
                      }
                      return (
                        <span className="font-semibold text-sm text-success">
                          ${minVariantPrice.toFixed(2)} – ${maxVariantPrice.toFixed(2)}
                        </span>
                      );
                    }
                    return <span className="font-semibold text-sm text-success">${Number(item.price || 0).toFixed(2)}</span>;
                  };

                  return (
                    <React.Fragment key={item._id}>
                      <tr className="border-b border-base-content/5">
                        <td className="py-3">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden ring-1 ring-base-content/10 bg-base-300">
                            {item.imageUrl ? (
                              <Image src={item.imageUrl} alt={item.productName} fill className="object-cover" />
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
                          <span className="badge badge-ghost rounded-lg text-xs font-medium">
                            {item.category?.name || item.category || '—'}
                          </span>
                        </td>
                        <td className="py-3 hidden lg:table-cell">
                          <span className="text-sm text-base-content/70">
                            {item.subcategory?.name || item.subcategory || '—'}
                          </span>
                        </td>
                        <td className="py-3">
                          {renderPrice()}
                        </td>
                        <td className="py-3">
                          {hasVariantList ? (
                            <button
                              className={`badge rounded-lg text-xs font-semibold cursor-pointer hover:opacity-80 ${
                                Number(displayQty) > 10 ? 'badge-success' : Number(displayQty) > 0 ? 'badge-warning' : 'badge-error'
                              }`}
                              title={`${variantList.length} variants · ${displayQty} total units`}
                              onClick={() => toggleVariants(item._id)}
                            >
                              {displayQty > 0 ? displayQty : 'Out'}
                              <span className="ml-0.5 opacity-60">({variantList.length})</span>
                              {isExpanded ? (
                                <FaChevronUp className="w-2.5 h-2.5 ml-0.5 inline" />
                              ) : (
                                <FaChevronDown className="w-2.5 h-2.5 ml-0.5 inline" />
                              )}
                            </button>
                          ) : (
                            <span className={`badge rounded-lg text-xs font-semibold ${
                              Number(displayQty) > 10 ? 'badge-success' : Number(displayQty) > 0 ? 'badge-warning' : 'badge-error'
                            }`}>
                              {displayQty > 0 ? displayQty : 'Out'}
                            </span>
                          )}
                        </td>
                        <td className="py-3">
                          {hasVariantList ? (
                            <span className="badge badge-primary badge-outline rounded-lg text-xs">Variants</span>
                          ) : (
                            <span className="text-xs text-base-content/30">—</span>
                          )}
                        </td>
                        <td className="py-3">
                          <div className="flex gap-1.5">
                            {hasVariantList && (
                              <button
                                className="btn btn-sm btn-ghost rounded-lg gap-1"
                                onClick={() => toggleVariants(item._id)}
                              >
                                {isExpanded ? (
                                  <FaChevronUp className="w-3 h-3" />
                                ) : (
                                  <FaChevronDown className="w-3 h-3" />
                                )}
                                Variants
                                <span className="badge badge-xs ml-0.5">{variantList.length}</span>
                              </button>
                            )}
                            <Link
                              href={`/admin-controls/inventory/${item._id}`}
                              className="btn btn-sm btn-primary btn-outline rounded-lg gap-1.5"
                            >
                              <FaEdit className="w-3 h-3" /> Edit
                            </Link>
                            <button
                              className="btn btn-sm btn-error btn-outline rounded-lg"
                              onClick={() => handleDelete(item._id)}
                            >
                              <FaTrash className="w-3 h-3" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Inline Variant Expansion */}
                      {isExpanded && hasVariantList && (
                        <tr className="border-b border-base-content/5">
                          <td colSpan={8} className="p-0">
                            <div className="bg-base-300/30 px-4 py-3 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-base-content/70">
                                  Variants ({variantList.length})
                                </span>
                                <Link
                                  href={`/admin-controls/inventory/${item._id}`}
                                  className="btn btn-xs btn-primary btn-outline rounded-lg gap-1"
                                >
                                  <FaEdit className="w-3 h-3" /> Manage Variants
                                </Link>
                              </div>
                              <div className="overflow-x-auto">
                                <table className="table table-xs w-full">
                                  <thead>
                                    <tr className="border-b border-base-content/10">
                                      <th className="text-xs font-medium text-base-content/50">Name</th>
                                      <th className="text-xs font-medium text-base-content/50">Color</th>
                                      <th className="text-xs font-medium text-base-content/50">Storage</th>
                                      <th className="text-xs font-medium text-base-content/50">Price</th>
                                      <th className="text-xs font-medium text-base-content/50">Qty</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {variantList.map((v: any, vi: number) => (
                                      <tr key={vi} className="hover:bg-base-200/30">
                                        <td className="py-1.5 px-2 text-xs text-base-content/80">{v.name || '—'}</td>
                                        <td className="py-1.5 px-2 text-xs text-base-content/80">{v.color || '—'}</td>
                                        <td className="py-1.5 px-2 text-xs text-base-content/80">{v.storage || '—'}</td>
                                        <td className="py-1.5 px-2 text-xs font-semibold text-success">${Number(v.price || 0).toFixed(2)}</td>
                                        <td className="py-1.5 px-2">
                                          <span className={`badge badge-xs rounded text-xs ${
                                            Number(v.quantity) > 10 ? 'badge-success' : Number(v.quantity) > 0 ? 'badge-warning' : 'badge-error'
                                          }`}>
                                            {v.quantity > 0 ? v.quantity : 'OOS'}
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
