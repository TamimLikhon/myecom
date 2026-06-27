'use client';

import React, { useRef, useState, useEffect } from 'react';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import FileInput from '@/components/FileInput';
import SubmitButton from '@/components/SubmitButton';
import TipTap from '@/components/TipTap';
import SpecificationsEditor from '@/components/SpecificationsEditor';
import VariantEditor from '@/components/VariantEditor';
import { VariantEntry } from '@/components/VariantEditor';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';
import {
  FaBox, FaPlus, FaEdit, FaTrash, FaTimes, FaChevronDown, FaChevronUp,
} from 'react-icons/fa';
import { FiPackage } from 'react-icons/fi';
import { apiFetch } from '@/lib/api';

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
  categoryId: string;
}

async function uploadFile(file: File, folder: string, token?: string): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('folder', folder);
  const res = await apiFetch<{ url: string }>('/api/upload', { method: 'POST', body: fd, token });
  if (!res.success) throw new Error(res.message || 'Upload failed');
  return (res as any).url as string;
}

export default function InventoryPage() {
  const { status, data: session } = useSession();
  const token = (session?.user as any)?.expressToken;
  const [inventory, setInventory] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [addSubcategories, setAddSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [addContent, setAddContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [addFile, setAddFile] = useState<File | null>(null);
  const [specifications, setSpecifications] = useState<{ key: string; value: string }[]>([]);
  const [hasVariants, setHasVariants] = useState(false);
  const [variantRows, setVariantRows] = useState<VariantEntry[]>([]);
  const [expandedVariants, setExpandedVariants] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterSubcategory, setFilterSubcategory] = useState<string>('');
  const [filterSubcategoriesList, setFilterSubcategoriesList] = useState<Subcategory[]>([]);
  const [viewMode, setViewMode] = useState<'all' | 'categorized'>('all');

  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);
  const failedRef = useRef<HTMLParagraphElement>(null);

  const fetchInventoryWithFilters = async (categoryId: string, subcategoryId: string, vMode: 'all' | 'categorized', authToken?: string) => {
    let endpoint = '/api/inventory';
    if (subcategoryId) endpoint = `/api/inventory/subcategory/${subcategoryId}`;
    else if (categoryId) endpoint = `/api/inventory/category/${categoryId}`;
    else if (vMode === 'categorized') endpoint = '/api/inventory/categorized';

    const res = await apiFetch<any>(endpoint, { token: authToken });
    return res.success ? (res.data || []) : [];
  };

  const refreshInventory = async () => {
    try {
      const data = await fetchInventoryWithFilters(filterCategory, filterSubcategory, viewMode, token);
      setInventory(data);
    } catch (e) {
      console.log(e);
    }
  };

  const handleFilterCategoryChange = async (categoryId: string) => {
    setFilterCategory(categoryId);
    setFilterSubcategory('');

    if (categoryId) {
      const res = await apiFetch<Subcategory[]>(`/api/subcategories/by-category/${categoryId}`, { token });
      if (res.success && res.data) setFilterSubcategoriesList(res.data);
      else setFilterSubcategoriesList([]);
    } else {
      setFilterSubcategoriesList([]);
    }

    try {
      const data = await fetchInventoryWithFilters(categoryId, '', viewMode, token);
      setInventory(data);
    } catch(e) { console.log(e); }
  };

  const handleFilterSubcategoryChange = async (subcategoryId: string) => {
    setFilterSubcategory(subcategoryId);
    try {
      const data = await fetchInventoryWithFilters(filterCategory, subcategoryId, viewMode, token);
      setInventory(data);
    } catch(e) { console.log(e); }
  };

  const handleViewModeChange = async (mode: 'all' | 'categorized') => {
    setViewMode(mode);
    try {
      const data = await fetchInventoryWithFilters(filterCategory, filterSubcategory, mode, token);
      setInventory(data);
    } catch(e) { console.log(e); }
  };

  useEffect(() => {
    if (status !== 'authenticated' || !token) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const [invRes, catRes] = await Promise.all([
          apiFetch<any[]>('/api/inventory', { token }),
          apiFetch<Category[]>('/api/categories/all-categories', { token }),
        ]);
        if (invRes.success && invRes.data) setInventory(invRes.data);
        if (catRes.success && catRes.data) setCategories(catRes.data);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [status, token]);

  if (status === 'loading') return <Loader />;
  if (session?.user?.role !== 'admin') return <MsgShower msg={'You are not admin!'} />;

  const handleAddCategoryChange = async (categoryId: string) => {
    if (categoryId) {
      const res = await apiFetch<Subcategory[]>(`/api/subcategories/by-category/${categoryId}`, { token });
      if (res.success && res.data) setAddSubcategories(res.data);
      else setAddSubcategories([]);
    } else {
      setAddSubcategories([]);
    }
  };

  const toggleVariants = (productId: string) => {
    setExpandedVariants((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const handleDelete = async (id: string) => {
    const res = await apiFetch(`/api/inventory/delete/${id}`, { method: 'DELETE', token });
    if (res.success) {
      setInventory((prev) => prev.filter((item) => item._id !== id));
      if (successRef.current) successRef.current.textContent = 'Deleted successfully!';
    } else {
      if (failedRef.current) failedRef.current.textContent = res.message || 'Delete failed';
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (successRef.current) successRef.current.textContent = '';
    if (failedRef.current) failedRef.current.textContent = '';
    setSubmitting(true);

    const form = e.currentTarget;
    const name = (form.elements.namedItem('name') as HTMLInputElement).value;
    const brand = (form.elements.namedItem('brand') as HTMLInputElement)?.value || '';
    const categoryVal = (form.elements.namedItem('category') as HTMLSelectElement).value;
    const subcategoryVal = (form.elements.namedItem('subcategory') as HTMLSelectElement)?.value || '';
    const basePriceVal = hasVariants ? undefined : parseFloat((form.elements.namedItem('basePrice') as HTMLInputElement)?.value || '0');
    const salePriceVal = hasVariants ? undefined : parseFloat((form.elements.namedItem('salePrice') as HTMLInputElement)?.value || '0') || undefined;
    const quantityVal = hasVariants ? 0 : parseInt((form.elements.namedItem('quantity') as HTMLInputElement)?.value || '0');

    try {
      let productImageUrl = '';
      if (!hasVariants && addFile) {
        productImageUrl = await uploadFile(addFile, 'inventory', token);
      }

      const variantPromises = variantRows.map(async (row) => {
        const uploadedUrls: string[] = await Promise.all(
          (row.imageFiles || []).map((f) => uploadFile(f, 'inventory', token))
        );
        const allImages = [...(row.imagePreviews || []), ...uploadedUrls];

        return {
          name: row.name,
          attributes: row.attributes,
          price: row.price,
          salePrice: row.salePrice,
          quantity: row.quantity,
          imageUrl: allImages,
        };
      });
      const variants = await Promise.all(variantPromises);

      const res = await apiFetch('/api/inventory/create', {
        method: 'POST',
        body: JSON.stringify({
          name,
          brand,
          description: addContent,
          basePrice: basePriceVal,
          salePrice: salePriceVal,
          quantity: quantityVal,
          category: categoryVal,
          subcategory: subcategoryVal || undefined,
          imageUrl: hasVariants ? undefined : productImageUrl,
          hasVariants: hasVariants && variants.length > 0,
          specifications,
          variants: hasVariants ? variants : [],
        }),
        token,
      });

      if (res.success) {
        formRef.current?.reset();
        setSelectedFile(null);
        setAddFile(null);
        setAddContent('');
        setAddSubcategories([]);
        setSpecifications([]);
        setHasVariants(false);
        setVariantRows([]);
        setShowForm(false);
        if (successRef.current) successRef.current.textContent = 'Product added!';
        await refreshInventory();
      } else {
        if (failedRef.current) failedRef.current.textContent = res.message || 'Create failed';
      }
    } catch (err: any) {
      if (failedRef.current) failedRef.current.textContent = err.message || 'Create failed';
    } finally {
      setSubmitting(false);
    }
  };

  const inputClasses = 'w-full rounded-xl bg-white border border-gray-200 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none';
  const selectClasses = 'w-full rounded-xl bg-white border border-gray-200 px-4 py-3 text-sm text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none';

  const qtyBadge = (qty: number) => {
    if (qty > 10) return 'bg-green-100 text-green-700';
    if (qty > 0) return 'bg-amber-100 text-amber-700';
    return 'bg-red-100 text-red-700';
  };

  return (
    <>
        <div className="space-y-8">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-100">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50">
              <FaBox className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
              <p className="text-sm text-gray-500 mt-0.5">Manage your products</p>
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
            className={`flex items-center gap-2 text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm ${
              showForm
                ? 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}>
            {showForm ? (
              <><FaTimes className="w-4 h-4" /> Cancel</>
            ) : (
              <><FaPlus className="w-4 h-4" /> Add Product</>
            )}
          </button>
        </div>

        {/* Add Product Form */}
        {showForm && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50">
                <FaPlus className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 text-lg">Add New Product</h3>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className={`grid grid-cols-1 ${hasVariants ? '' : 'lg:grid-cols-2'} gap-5`}>
                <label className={`flex flex-col gap-1.5 ${hasVariants ? 'lg:col-span-2' : ''}`}>
                  <span className="text-sm font-semibold text-gray-700">Product Name <span className="text-red-500">*</span></span>
                  <input name="name" required className={inputClasses} placeholder="Enter product name" />
                </label>
                {!hasVariants && (
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-gray-700">Product Image</span>
                    <FileInput nameAttr="imageUrl" requiredAttr={false} selectedFile={selectedFile} setSelectedFile={setSelectedFile} onFileSelect={(f) => setAddFile(f)} />
                  </label>
                )}
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-semibold text-gray-700">Brand</span>
                <input name="brand" className={inputClasses} placeholder="e.g. Apple, Samsung" />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-gray-700">Category <span className="text-red-500">*</span></span>
                  <select name="category" required className={selectClasses} defaultValue="" onChange={(e) => handleAddCategoryChange(e.target.value)}>
                    <option value="" disabled>Select category</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-gray-700">Subcategory</span>
                  <select name="subcategory" className={selectClasses} defaultValue="" disabled={addSubcategories.length === 0}>
                    <option value="">None</option>
                    {addSubcategories.map((sub) => (
                      <option key={sub._id} value={sub._id}>{sub.name}</option>
                    ))}
                  </select>
                </label>
              </div>

              {!hasVariants && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-gray-700">Base Price</span>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                      <input name="basePrice" type="number" step="0.01" min="0" className={`${inputClasses} pl-8`} placeholder="0.00" />
                    </div>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-gray-700">Sale Price</span>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                      <input name="salePrice" type="number" step="0.01" min="0" className={`${inputClasses} pl-8`} placeholder="0.00" />
                    </div>
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-gray-700">Quantity</span>
                    <input name="quantity" type="number" min="0" className={inputClasses} placeholder="0" />
                  </label>
                </div>
              )}

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-blue-600 rounded"
                  checked={hasVariants}
                  onChange={(e) => { setHasVariants(e.target.checked); if (!e.target.checked) setVariantRows([]); }}
                />
                <span className="text-sm text-gray-700">
                  Has variants <span className="text-gray-400">(e.g. Color, Storage — each with images)</span>
                </span>
              </label>

              {hasVariants && <VariantEditor variants={variantRows} onChange={setVariantRows} />}

              <div>
                <span className="text-sm font-semibold text-gray-700 block mb-3">Specifications</span>
                <SpecificationsEditor specs={specifications} onChange={setSpecifications} />
              </div>

              <div>
                <span className="text-sm font-semibold text-gray-700 block mb-2">Description</span>
                <TipTap content={addContent} onChange={setAddContent} description="" />
              </div>

              <div className="flex justify-end pt-2">
                <SubmitButton />
              </div>
            </form>
          </div>
        )}

        <p ref={successRef} className="text-center font-medium text-green-600" />
        <p ref={failedRef} className="text-center font-medium text-red-600" />

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-3 bg-gray-50 border border-gray-200 p-4 rounded-2xl">
          {/* View toggle */}
          <div className="flex rounded-xl border border-gray-200 overflow-hidden bg-white">
            <button
              className={`px-4 py-2 text-sm font-semibold transition-colors ${viewMode === 'all' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              onClick={() => handleViewModeChange('all')}>
              All
            </button>
            <button
              className={`px-4 py-2 text-sm font-semibold transition-colors border-l border-gray-200 ${viewMode === 'categorized' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              onClick={() => handleViewModeChange('categorized')}>
              By Category
            </button>
          </div>

          <select
            className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none w-full md:w-auto"
            value={filterCategory}
            onChange={(e) => handleFilterCategoryChange(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>

          <select
            className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none w-full md:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
            value={filterSubcategory}
            onChange={(e) => handleFilterSubcategoryChange(e.target.value)}
            disabled={filterSubcategoriesList.length === 0}>
            <option value="">All Subcategories</option>
            {filterSubcategoriesList.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </div>

        {/* Inventory Table */}
        {inventory.length < 1 ? (
          <div className="bg-gray-50 border border-gray-200 rounded-2xl p-16 flex flex-col items-center gap-4">
            <div className="flex items-center justify-center w-20 h-20 rounded-full bg-gray-100">
              <FiPackage className="w-9 h-9 text-gray-300" />
            </div>
            <p className="text-gray-500 font-medium">No products in inventory</p>
            <button
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
              onClick={() => setShowForm(true)}>
              <FaPlus className="w-3.5 h-3.5" /> Add your first product
            </button>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
              <span className="text-sm font-semibold text-gray-700">
                {inventory.length} product{inventory.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4">Image</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4">Product Name</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4 hidden md:table-cell">Category</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4 hidden lg:table-cell">Subcategory</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4">Price</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4">Qty</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4">Type</th>
                    <th className="text-left text-xs font-semibold uppercase tracking-wider text-gray-400 py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => {
                    const isExpanded = !!expandedVariants[item._id];
                    const variantList = item.variants || [];
                    const hasVariantList = item.hasVariants && variantList.length > 0;

                    const totalVariantQty = variantList.reduce((sum: number, v: any) => sum + (v.quantity || 0), 0);
                    const minVariantPrice = variantList.length > 0 ? Math.min(...variantList.map((v: any) => v.price || 0)) : 0;
                    const maxVariantPrice = variantList.length > 0 ? Math.max(...variantList.map((v: any) => v.price || 0)) : 0;
                    const displayQty = hasVariantList ? totalVariantQty : item.quantity;

                    const displayImage = typeof item.imageUrl === 'string'
                      ? item.imageUrl
                      : (Array.isArray(item.imageUrl) ? item.imageUrl[0] : null);

                    const renderPrice = () => {
                      if (hasVariantList && variantList.length > 0) {
                        if (minVariantPrice === maxVariantPrice) {
                          return <span className="font-semibold text-green-600">${minVariantPrice.toFixed(2)}</span>;
                        }
                        return <span className="font-semibold text-green-600">${minVariantPrice.toFixed(2)} – ${maxVariantPrice.toFixed(2)}</span>;
                      }
                      const p = item.salePrice || item.basePrice || 0;
                      return <span className="font-semibold text-green-600">${Number(p).toFixed(2)}</span>;
                    };

                    return (
                      <React.Fragment key={item._id}>
                        <tr className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="relative w-11 h-11 rounded-lg overflow-hidden border border-gray-100 bg-gray-50">
                              {displayImage ? (
                                <Image src={displayImage} alt={item.name} fill className="object-cover" />
                              ) : (
                                <div className="flex items-center justify-center w-full h-full">
                                  <FaBox className="w-4 h-4 text-gray-300" />
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-gray-900">{item.name}</span>
                          </td>
                          <td className="py-3 px-4 hidden md:table-cell">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                              {item.category?.name || '—'}
                            </span>
                          </td>
                          <td className="py-3 px-4 hidden lg:table-cell">
                            <span className="text-gray-500 text-xs">{item.subcategory?.name || '—'}</span>
                          </td>
                          <td className="py-3 px-4">{renderPrice()}</td>
                          <td className="py-3 px-4">
                            {hasVariantList ? (
                              <button
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer hover:opacity-80 ${qtyBadge(Number(displayQty))}`}
                                onClick={() => toggleVariants(item._id)}>
                                {displayQty > 0 ? displayQty : 'Out'}
                                <span className="opacity-60">({variantList.length})</span>
                                {isExpanded ? <FaChevronUp className="w-2.5 h-2.5" /> : <FaChevronDown className="w-2.5 h-2.5" />}
                              </button>
                            ) : (
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${qtyBadge(Number(displayQty))}`}>
                                {displayQty > 0 ? displayQty : 'Out'}
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {hasVariantList ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">Variants</span>
                            ) : (
                              <span className="text-gray-300 text-xs">—</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-1.5 items-center">
                              {hasVariantList && (
                                <button
                                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-medium transition-colors"
                                  onClick={() => toggleVariants(item._id)}>
                                  {isExpanded ? <FaChevronUp className="w-3 h-3" /> : <FaChevronDown className="w-3 h-3" />}
                                  <span>Variants <span className="text-gray-400">({variantList.length})</span></span>
                                </button>
                              )}
                              <Link
                                href={`/admin-controls/inventory/${item._id}`}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 text-xs font-medium transition-colors">
                                <FaEdit className="w-3 h-3" /> Edit
                              </Link>
                              <button
                                className="flex items-center justify-center w-7 h-7 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                                onClick={() => handleDelete(item._id)}>
                                <FaTrash className="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expanded Variants Row */}
                        {isExpanded && hasVariantList && (
                          <tr className="border-b border-gray-100">
                            <td colSpan={8} className="p-0">
                              <div className="bg-gray-50 px-6 py-4 space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-semibold text-gray-600">Variants ({variantList.length})</span>
                                  <Link
                                    href={`/admin-controls/inventory/${item._id}`}
                                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 text-xs font-medium transition-colors">
                                    <FaEdit className="w-2.5 h-2.5" /> Manage Variants
                                  </Link>
                                </div>
                                <div className="overflow-x-auto">
                                  <table className="w-full text-xs">
                                    <thead>
                                      <tr className="border-b border-gray-200">
                                        <th className="text-left font-semibold text-gray-400 py-2 px-3">Name</th>
                                        <th className="text-left font-semibold text-gray-400 py-2 px-3">Attributes</th>
                                        <th className="text-left font-semibold text-gray-400 py-2 px-3">Price</th>
                                        <th className="text-left font-semibold text-gray-400 py-2 px-3">Qty</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {variantList.map((v: any, vi: number) => (
                                        <tr key={vi} className="hover:bg-gray-100/50 border-b border-gray-100 last:border-0">
                                          <td className="py-2 px-3 text-gray-700">{v.name || '—'}</td>
                                          <td className="py-2 px-3 text-gray-500">
                                            {(v.attributes || []).map((a: any) => `${a.key}: ${a.value}`).join(' · ') || '—'}
                                          </td>
                                          <td className="py-2 px-3 font-semibold text-green-600">${Number(v.price || 0).toFixed(2)}</td>
                                          <td className="py-2 px-3">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${qtyBadge(Number(v.quantity))}`}>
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
    </>
  );
}
