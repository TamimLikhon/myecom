"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Product {
  _id: string;
  name: string;
  slug?: string;
  imageUrl?: string;
  price: number;
  isParent: boolean;
  variantCount: number;
  variantMinPrice: number;
  variantMaxPrice: number;
  variants: {
    imageUrl?: string;
  }[];
  activeOffer?: {
    discountPercentage: number;
  };
}

interface Category {
  _id: string;
  name: string;
}

interface Subcategory {
  _id: string;
  name: string;
}

function productSlug(product: Product) {
  if (product.slug) return product.slug;
  const name = product.name || '';
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function discountPrice(originalPrice: number, discountPercentage: number) {
  return (originalPrice * (1 - discountPercentage / 100)).toFixed(2);
}

export default function ProductsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const limit = 12; //don't limit hard coded
  
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categories/all-categories`);
        const data = await res.json();
        if (data.success) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch categories", error);
      }
    };
    fetchCategories();
  }, []);

  // Fetch Subcategories when Category changes
  useEffect(() => {
    if (!selectedCategory) {
      setSubcategories([]);
      setSelectedSubcategory('');
      return;
    }
    const fetchSubcategories = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/subcategories/by-category/${selectedCategory}`);
        const data = await res.json();
        if (data.success) {
          setSubcategories(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch subcategories", error);
      }
    };
    fetchSubcategories();
  }, [selectedCategory]);

  // Fetch Products
  useEffect(() => {
    const fetchProducts = async () => {
      setLoadingProducts(true);
      try {
        let url = `${process.env.NEXT_PUBLIC_API_URL}/api/products/all-products?page=${page}&limit=${limit}`;
        if (selectedCategory) url += `&category=${selectedCategory}`;
        if (selectedSubcategory) url += `&subcategory=${selectedSubcategory}`;
        
        const res = await fetch(url);
        const data = await res.json();
        if (data.success) {
          setProducts(data.products);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Failed to fetch products", error);
        setProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, [selectedCategory, selectedSubcategory, page]);

  return (
    <div className="max-w-7xl mx-auto px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-bold mb-8">All Products</h1>

      {/* Category Selection */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => { setSelectedCategory(''); setSelectedSubcategory(''); setPage(1); }}
          className={`btn btn-sm ${selectedCategory === '' ? 'btn-primary' : 'btn-outline border-white/20 hover:border-white/50'}`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => { setSelectedCategory(cat._id); setSelectedSubcategory(''); setPage(1); }}
            className={`btn btn-sm ${selectedCategory === cat._id ? 'btn-primary' : 'btn-outline border-white/20 hover:border-white/50'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Subcategory Selection (Dropdown) */}
      {selectedCategory && subcategories.length > 0 && (
        <div className="mb-8">
          <select 
            className="select select-bordered w-full max-w-xs bg-slate-800 border-white/20"
            value={selectedSubcategory}
            onChange={(e) => { setSelectedSubcategory(e.target.value); setPage(1); }}
          >
            <option value="">All Subcategories</option>
            {subcategories.map(sub => (
              <option key={sub._id} value={sub._id}>{sub.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Products Grid */}
      {loadingProducts ? (
        <div className="flex justify-center my-20">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      ) : products.length === 0 ? (
        <p className="text-white/60">No products available yet.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product: Product) => {
              let img =
                typeof product.imageUrl === 'string'
                  ? product.imageUrl
                  : product.imageUrl?.[0];
              if (!img && product.variantCount > 0 && product.variants && product.variants.length > 0) {
                img = product.variants[0].imageUrl;
              }
              const finalImgUrl = img || '/placeholder.jpg'; // Fallback if no image found

              const showFrom =
                product.isParent &&
                product.variantMinPrice != null;
              const hasRange =
                product.isParent &&
                product.variantMinPrice != null &&
                product.variantMaxPrice != null &&
                product.variantMinPrice !== product.variantMaxPrice;
              const displayPrice = showFrom
                ? product.variantMinPrice
                : product.price;

              const renderPrice = () => {
                if (product.activeOffer) {
                  const discount = product.activeOffer.discountPercentage;
                  if (hasRange) {
                    const minD = (product.variantMinPrice! * (1 - discount / 100)).toFixed(2);
                    const maxD = (product.variantMaxPrice! * (1 - discount / 100)).toFixed(2);
                    return (
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-emerald-400 font-semibold">${minD} – ${maxD}</p>
                        <p className="text-white/40 text-xs line-through">
                          ${Number(product.variantMinPrice).toFixed(2)} – ${Number(product.variantMaxPrice).toFixed(2)}
                        </p>
                        <span className="badge badge-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                          {discount}% OFF
                        </span>
                      </div>
                    );
                  }
                  return (
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-emerald-400 font-semibold">
                        {showFrom ? 'From ' : ''}${discountPrice(displayPrice!, discount)}
                      </p>
                      <p className="text-white/40 text-xs line-through">${Number(displayPrice).toFixed(2)}</p>
                      <span className="badge badge-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                        {discount}% OFF
                      </span>
                    </div>
                  );
                }
                return (
                  <p className="text-emerald-400 font-semibold">
                    {hasRange
                      ? `$${Number(product.variantMinPrice).toFixed(2)} – $${Number(product.variantMaxPrice).toFixed(2)}`
                      : showFrom
                        ? `From $${Number(displayPrice).toFixed(2)}`
                        : `$${Number(displayPrice).toFixed(2)}`}
                  </p>
                );
              };

              return (
                <Link
                  key={product._id}
                  href={`/products/${productSlug(product)}`}
                  className="card bg-slate-800/60 backdrop-blur border border-white/10 hover:border-white/30 transition shadow-lg"
                >
                  <Image
                    src={finalImgUrl as string}
                    alt={product.name}
                    width={400}
                    height={300}
                    className="object-cover h-48 w-full"
                    loading="lazy"
                  />
                  <div className="card-body p-4">
                    <h2 className="card-title text-base">
                      {product.name}
                    </h2>
                    {product.variantCount > 0 && (
                      <p className="text-xs text-base-content/50 -mt-1">
                        {product.variantCount} variant
                        {product.variantCount !== 1 ? 's' : ''}
                      </p>
                    )}
                    {renderPrice()}
                  </div>
                </Link>
              );
            })}
          </div>
          
          {/* Pagination Controls */}
          <div className="flex justify-center gap-4 mt-10">
            <button 
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="btn btn-outline border-white/20 hover:border-white/50"
            >
              Previous
            </button>
            <span className="flex items-center text-white/80">Page {page}</span>
            <button 
              onClick={() => setPage(p => p + 1)}
              disabled={products.length < limit}
              className="btn btn-outline border-white/20 hover:border-white/50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
