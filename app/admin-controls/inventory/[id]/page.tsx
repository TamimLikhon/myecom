'use client';

import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { FaBox, FaArrowLeft, FaSave, FaMagic, FaTimes, FaPlus, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import TipTap from '@/components/TipTap';
import SpecificationsEditor from '@/components/SpecificationsEditor';
import ColorImagesEditor from '@/components/ColorImagesEditor';
import MobilePhoneVariantEditor from '@/components/MobilePhoneVariantEditor';
import { fetchInventoryById, updateInventoryAction, uploadColorImagesAction, fetchVariantsByParentAction, bulkUpdateVariantsAction, generateVariantsAction } from '@/actions/inventoryActions';
import { fetchAllCategoryAction } from '@/actions/categoryActions';
import { fetchSubcategoriesByCategoryAction } from '@/actions/subcategoryActions';

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
  categoryId: string;
}

export default function EditInventoryPage() {
  const { status, data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [productName, setProductName] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [quantity, setQuantity] = useState(0);
  const [category, setCategory] = useState('');
  const [subcategory, setSubcategory] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [modelField, setModelField] = useState('');
  const [isParent, setIsParent] = useState(false);
  const [specifications, setSpecifications] = useState<{ name: string; value: string }[]>([]);
  const [colorSections, setColorSections] = useState<{ id: string; color: string; existingUrls: string[]; newFiles: File[] }[]>([]);
  const [selectedCategoryName, setSelectedCategoryName] = useState('');

  const [mobileRegions, setMobileRegions] = useState<string[]>([]);
  const [mobileStorages, setMobileStorages] = useState<string[]>([]);
  const [mobileColors, setMobileColors] = useState<{ id: string; color: string; existingUrls: string[]; newFiles: File[] }[]>([]);

  const isMobilePhone = selectedCategoryName.toLowerCase() === 'mobile-phone';

  const [variantQtySum, setVariantQtySum] = useState<number | null>(null);

  // Variant quantity editor state
  const [variants, setVariants] = useState<any[]>([]);
  const [variantPrices, setVariantPrices] = useState<Record<string, number>>({});
  const [variantQuantities, setVariantQuantities] = useState<Record<string, number>>({});
  const [savingVariants, setSavingVariants] = useState(false);

  // Generate variants modal
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [genAttrPairs, setGenAttrPairs] = useState<{ key: string; values: string }[]>([
    { key: '', values: '' },
    { key: '', values: '' },
  ]);

  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [product, cats] = await Promise.all([
          fetchInventoryById(id),
          fetchAllCategoryAction(),
        ]);
        if (!product || !cats) {
          setIsError(true);
          setMessage('Product not found');
          setLoading(false);
          return;
        }
        setCategories(cats);
        setProductName(product.productName);
        setShortDescription(product.shortDescription || '');
        setDescription(product.description || '');
        setPrice(product.price);
        setQuantity(product.quantity);
        setCategory(product.category?._id || product.category || '');
        setSubcategory(product.subcategory?._id || product.subcategory || '');
        setImageUrl(product.imageUrl || '');
        setModelField(product.model || '');
        setIsParent(product.isParent || false);

        if (product.isParent) {
          const vars = await fetchVariantsByParentAction(id);
          const sum = vars.reduce((acc: number, v: any) => acc + (v.quantity || 0), 0);
          setVariantQtySum(sum);
          setVariants(vars);
          const prices: Record<string, number> = {};
          const quantities: Record<string, number> = {};
          for (const v of vars) {
            prices[v._id] = v.price;
            quantities[v._id] = v.quantity;
          }
          setVariantPrices(prices);
          setVariantQuantities(quantities);
        }

        setSpecifications(product.specifications || []);
        setMobileRegions(product.regions || []);
        setMobileStorages(product.storages || []);

        if (product.colorImages?.length > 0) {
          setColorSections(
            product.colorImages.map((ci: { color: string; urls: string[] }) => ({
              id: crypto.randomUUID(),
              color: ci.color,
              existingUrls: ci.urls,
              newFiles: [],
            }))
          );
          setMobileColors(
            product.colorImages.map((ci: { color: string; urls: string[] }) => ({
              id: crypto.randomUUID(),
              color: ci.color,
              existingUrls: ci.urls,
              newFiles: [],
            }))
          );
        }

        const catId = product.category?._id || product.category;
        if (catId) {
          const found = cats.find((c: Category) => c._id === catId);
          setSelectedCategoryName(found?.name || '');
          const subs = await fetchSubcategoriesByCategoryAction(catId);
          setSubcategories(subs);
        }
      } catch (e: any) {
        setIsError(true);
        setMessage(e.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleCategoryChange = async (catId: string) => {
    setCategory(catId);
    setSubcategory('');
    if (catId) {
      const found = categories.find((c) => c._id === catId);
      setSelectedCategoryName(found?.name || '');
      const subs = await fetchSubcategoriesByCategoryAction(catId);
      setSubcategories(subs);
    } else {
      setSubcategories([]);
      setSelectedCategoryName('');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    setIsError(false);

    try {
      let colorImages: { color: string; urls: string[] }[] = [];

      const targetSections = isMobilePhone ? mobileColors : colorSections;
      const hasNewFiles = targetSections.some(s => s.newFiles.length > 0);

      if (hasNewFiles) {
        const fd = new FormData();
        fd.append('colorCount', String(targetSections.length));
        targetSections.forEach((section, i) => {
          fd.append(`colorName_${i}`, section.color);
          fd.append(`colorExistingUrls_${i}`, JSON.stringify(section.existingUrls));
          fd.append(`colorFileCount_${i}`, String(section.newFiles.length));
          section.newFiles.forEach((file, j) => {
            fd.append(`colorFile_${i}_${j}`, file);
          });
        });
        const pSlug = productName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const mSlug = modelField.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        const uploadResult = await uploadColorImagesAction(fd, pSlug, mSlug);
        if (uploadResult?.error) {
          setMessage(uploadResult.error);
          setIsError(true);
          setSaving(false);
          return;
        }
        colorImages = uploadResult?.colorImages || [];
      } else {
        colorImages = targetSections
          .filter(s => s.color.trim())
          .map(s => ({ color: s.color.trim(), urls: s.existingUrls }));
      }

      await updateInventoryAction(id, {
        productName,
        shortDescription,
        description,
        ...(isParent ? {} : { quantity: Number(quantity) }),
        price: Number(price),
        category,
        subcategory: subcategory || '',
        model: modelField,
        isParent,
        specifications,
        colorImages,
        imageUrl: imageUrl || colorImages[0]?.urls?.[0] || '',
        regions: isMobilePhone ? mobileRegions : [],
        storages: isMobilePhone ? mobileStorages : [],
      });

      if (isMobilePhone) {
        setMobileColors(
          colorImages.map((ci) => ({
            id: crypto.randomUUID(),
            color: ci.color,
            existingUrls: ci.urls,
            newFiles: [],
          }))
        );
      } else {
        setColorSections(
          colorImages.map((ci) => ({
            id: crypto.randomUUID(),
            color: ci.color,
            existingUrls: ci.urls,
            newFiles: [],
          }))
        );
      }

      setMessage('Product updated successfully!');
      setIsError(false);
    } catch (e: any) {
      setMessage(e.message || 'Failed to update');
      setIsError(true);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveVariants = async () => {
    setSavingVariants(true);
    setMessage('');
    setIsError(false);

    try {
      const updates = variants.map((v) => ({
        variantId: v._id,
        quantity: variantQuantities[v._id] ?? 0,
        price: variantPrices[v._id] ?? 0,
      }));

      const result = await bulkUpdateVariantsAction(id, updates);
      if (result?.success) {
        const sum = updates.reduce((acc, u) => acc + (u.quantity || 0), 0);
        setVariantQtySum(sum);
        setMessage('Variant quantities saved!');
      } else {
        throw new Error(result?.error || 'Failed to save variants');
      }
    } catch (e: any) {
      setMessage(e.message || 'Failed to save variant quantities');
      setIsError(true);
    } finally {
      setSavingVariants(false);
    }
  };

  const handleGenerateVariants = async () => {
    const attributes: Record<string, string[]> = {};
    for (const pair of genAttrPairs) {
      const key = pair.key.trim();
      const values = pair.values.split(',').map((v) => v.trim()).filter(Boolean);
      if (key && values.length > 0) attributes[key] = values;
    }
    if (Object.keys(attributes).length === 0) return;

    const result = await generateVariantsAction(id, attributes);
    if (result?.success) {
      const vars = await fetchVariantsByParentAction(id);
      setVariants(vars);
      const prices: Record<string, number> = {};
      const quantities: Record<string, number> = {};
      for (const v of vars) {
        prices[v._id] = v.price;
        quantities[v._id] = v.quantity;
      }
      setVariantPrices(prices);
      setVariantQuantities(quantities);
      const sum = vars.reduce((acc, v) => acc + (v.quantity || 0), 0);
      setVariantQtySum(sum);
      setShowGenerateModal(false);
      setMessage(`Generated ${result.count} variants!`);
    } else {
      setMessage(result?.error || 'Failed to generate variants');
      setIsError(true);
    }
  };

  if (status === 'loading' || loading) return <Loader />;
  if (session?.user?.role !== 'admin') return <MsgShower msg="You are not admin!" />;
  if (isError && !productName) return <MsgShower msg={message} />;

  const inputClasses = 'w-full rounded-xl bg-base-300/50 border border-base-content/10 px-4 py-3 text-sm placeholder:text-base-content/40 focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 outline-none';
  const selectClasses = 'select rounded-xl bg-base-300/50 border border-base-content/10 text-sm focus:border-primary/50 focus:bg-base-300 focus:ring-1 focus:ring-primary/30 transition-all duration-200 w-full';

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            className="btn btn-sm btn-ghost rounded-lg"
            onClick={() => router.back()}
          >
            <FaArrowLeft className="w-4 h-4" />
          </button>
          <div className="p-2 rounded-xl bg-primary/10">
            <FaBox className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-bold text-xl text-white">Edit Product</h2>
            <p className="text-sm text-base-content/60">{productName}</p>
          </div>
        </div>
        <button
          className="btn btn-primary rounded-xl gap-2 px-6 h-10 min-h-0 font-medium text-sm"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {message && (
        <div className={`alert ${isError ? 'alert-error' : 'alert-success'} rounded-xl`}>
          <span className="text-sm">{message}</span>
        </div>
      )}

      <div className="card bg-base-100 border border-base-content/10 shadow-xl rounded-2xl">
        <div className="card-body p-6 space-y-5">
          {/* Row 1: Product Name + Short Description + Model */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Product Name</span>
              <input
                className={inputClasses}
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Short Description</span>
              <textarea
                className={`${inputClasses} resize-none`}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                rows={1}
              />
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Model</span>
              <input
                className={inputClasses}
                value={modelField}
                onChange={(e) => setModelField(e.target.value)}
                placeholder="e.g. 17 Pro Max"
              />
            </label>
          </div>

          {/* Row 2: Price + Quantity + Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Price</span>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/50 text-sm">$</span>
                <input
                  type="number" step="0.01" min="0"
                  className={`${inputClasses} pl-8`}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                />
              </div>
            </label>
            {isParent ? (
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">
                  Total Variant Qty <span className="text-base-content/40">(computed)</span>
                </span>
                <input
                  type="number" min="0"
                  className={`${inputClasses} opacity-60`}
                  value={variantQtySum ?? 0}
                  disabled
                  readOnly
                />
              </label>
            ) : (
              <label className="form-control gap-2">
                <span className="text-sm font-medium text-base-content/80">Quantity</span>
                <input
                  type="number" min="0"
                  className={inputClasses}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                />
              </label>
            )}
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Category</span>
              <select
                className={selectClasses}
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Row 3: Subcategory + Image URL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Subcategory</span>
              <select
                className={selectClasses}
                value={subcategory}
                disabled={subcategories.length === 0}
                onChange={(e) => setSubcategory(e.target.value)}
              >
                <option value="">None</option>
                {subcategories.map((sub) => (
                  <option key={sub._id} value={sub._id}>{sub.name}</option>
                ))}
              </select>
            </label>
            <label className="form-control gap-2">
              <span className="text-sm font-medium text-base-content/80">Image URL</span>
              <input
                className={inputClasses}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </label>
          </div>

          {/* Row 4: Product Type */}
          <label className="form-control gap-2">
            <span className="text-sm font-medium text-base-content/80">Product Type</span>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                className="checkbox checkbox-primary checkbox-sm"
                checked={isParent}
                onChange={(e) => setIsParent(e.target.checked)}
              />
              <span className="text-sm text-base-content/70">
                Has variants <span className="text-base-content/40">(colors, sizes, etc.)</span>
              </span>
            </label>
          </label>

          {/* Variant Inventory Editor */}
          {isParent && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-base-content/80">Variant Inventory</span>
                <div className="flex gap-2">
                  <button
                    className="btn btn-xs btn-primary btn-outline rounded gap-1"
                    onClick={handleSaveVariants}
                    disabled={savingVariants || variants.length === 0}
                  >
                    {savingVariants ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <FaSave className="w-3 h-3" />
                    )}
                    Save Quantities
                  </button>
                  <button
                    className="btn btn-xs btn-secondary btn-outline rounded gap-1"
                    onClick={() => setShowGenerateModal(true)}
                  >
                    <FaMagic className="w-3 h-3" /> Generate
                  </button>
                </div>
              </div>

              {variants.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-base-content/10">
                  <table className="table table-sm w-full">
                    <thead>
                      <tr className="border-b border-base-content/10 bg-base-200/50">
                        <th className="text-xs font-medium text-base-content/50">Color</th>
                        <th className="text-xs font-medium text-base-content/50">Storage</th>
                        <th className="text-xs font-medium text-base-content/50">Region</th>
                        <th className="text-xs font-medium text-base-content/50">Price</th>
                        <th className="text-xs font-medium text-base-content/50">Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {variants.map((v) => (
                        <tr key={v._id} className="hover:bg-base-200/30">
                          <td className="py-1.5 px-2">
                            <span className="text-xs text-base-content/80">
                              {v.variationAttributes?.Color || v.variationAttributes?.color || '—'}
                            </span>
                          </td>
                          <td className="py-1.5 px-2">
                            <span className="text-xs text-base-content/80">
                              {v.variationAttributes?.Storage || v.variationAttributes?.storage || '—'}
                            </span>
                          </td>
                          <td className="py-1.5 px-2">
                            <span className="text-xs text-base-content/80">
                              {v.variationAttributes?.Region || v.variationAttributes?.region || '—'}
                            </span>
                          </td>
                          <td className="py-1.5 px-2">
                            <input
                              className="input input-xs input-bordered rounded w-20 text-xs"
                              type="number" step="0.01"
                              value={variantPrices[v._id] ?? 0}
                              onChange={(e) =>
                                setVariantPrices((prev) => ({ ...prev, [v._id]: Number(e.target.value) }))
                              }
                            />
                          </td>
                          <td className="py-1.5 px-2">
                            <input
                              className="input input-xs input-bordered rounded w-16 text-xs"
                              type="number" min="0"
                              value={variantQuantities[v._id] ?? 0}
                              onChange={(e) =>
                                setVariantQuantities((prev) => ({ ...prev, [v._id]: Number(e.target.value) }))
                              }
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="card bg-base-200/30 border border-dashed border-base-content/20 rounded-xl py-8">
                  <p className="text-sm text-base-content/50 text-center">
                    No variants yet. Generate them from attribute combinations above.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Specifications */}
          <div>
            <span className="text-sm font-medium text-base-content/80 block mb-3">Specifications</span>
            <SpecificationsEditor specs={specifications} onChange={setSpecifications} />
          </div>

          {/* Color Images Gallery */}
          <div>
            <span className="text-sm font-medium text-base-content/80 block mb-3">
              {isMobilePhone ? 'Color Images' : 'Color Images Gallery'}
            </span>
            {isMobilePhone ? (
              <MobilePhoneVariantEditor
                regions={mobileRegions}
                setRegions={setMobileRegions}
                storages={mobileStorages}
                setStorages={setMobileStorages}
                colors={mobileColors}
                setColors={setMobileColors}
              />
            ) : (
              <ColorImagesEditor sections={colorSections} onChange={setColorSections} />
            )}
          </div>

          {/* Full Description */}
          <div>
            <span className="text-sm font-medium text-base-content/80 block mb-2">Full Description</span>
            <TipTap content={description} onChange={setDescription} description="Full product description" />
          </div>

          {/* Image Preview */}
          {imageUrl && (
            <div className="relative w-40 h-40 rounded-xl overflow-hidden ring-1 ring-base-content/10">
              <Image src={imageUrl} alt={productName} fill className="object-cover" />
            </div>
          )}
        </div>
      </div>

      {/* Generate Variants Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowGenerateModal(false)} />
          <div className="relative card bg-base-100 border border-base-content/10 shadow-2xl rounded-2xl w-full max-w-lg mx-4">
            <div className="card-body p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10">
                    <FaMagic className="w-4 h-4 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">Generate Variants</h3>
                </div>
                <button className="btn btn-sm btn-ghost rounded-lg" onClick={() => setShowGenerateModal(false)}>
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-base-content/60 mb-4">
                Define attributes and their values. All combinations will be generated.
              </p>

              <div className="space-y-3">
                {genAttrPairs.map((pair, i) => (
                  <div key={i} className="flex gap-2 items-start">
                    <input
                      className="input input-bordered input-sm rounded-lg w-1/3"
                      placeholder="e.g. Color"
                      value={pair.key}
                      onChange={(e) => {
                        const next = [...genAttrPairs];
                        next[i] = { ...next[i], key: e.target.value };
                        setGenAttrPairs(next);
                      }}
                    />
                    <input
                      className="input input-bordered input-sm rounded-lg flex-1"
                      placeholder="Red, Blue, Green"
                      value={pair.values}
                      onChange={(e) => {
                        const next = [...genAttrPairs];
                        next[i] = { ...next[i], values: e.target.value };
                        setGenAttrPairs(next);
                      }}
                    />
                    <button
                      className="btn btn-sm btn-ghost rounded-lg text-error"
                      disabled={genAttrPairs.length <= 1}
                      onClick={() => setGenAttrPairs(genAttrPairs.filter((_, idx) => idx !== i))}
                    >
                      <FaTimes className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                className="btn btn-sm btn-ghost rounded-lg mt-2 w-fit"
                onClick={() => setGenAttrPairs([...genAttrPairs, { key: '', values: '' }])}
              >
                <FaPlus className="w-3 h-3" /> Add attribute
              </button>

              <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-base-content/10">
                <button className="btn btn-ghost rounded-lg" onClick={() => setShowGenerateModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary rounded-lg" onClick={handleGenerateVariants}>
                  <FaMagic className="w-4 h-4" /> Generate
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
