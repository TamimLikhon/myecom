import Image from 'next/image';
import Link from 'next/link';

const fetchProductsByCategoryAndSubcategory = async (category: string, subcategory: string) => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/products/all-products?category=${category}&subcategory=${subcategory}`, {
    cache: 'no-store',
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.products;
};

function productSlug(product: any) {
  if (product.slug) return product.slug;
  const name = product.name;
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function name(product: any) {
  return product.name;
}

function discountPrice(originalPrice: number, discountPercentage: number) {
  return (originalPrice * (1 - discountPercentage / 100)).toFixed(2);
}

export default async function SubcategoryPage({ params }: { params: { category: string, subcategory: string } }) {
  const products = await fetchProductsByCategoryAndSubcategory(params.category, params.subcategory);
  const formattedCategory = params.category.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  const formattedSubcategory = params.subcategory.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
    <div className="max-w-7xl mx-auto px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-bold mb-8">
        <Link href={`/products/category/${params.category}`} className="text-gray-400 hover:text-white transition">
          {formattedCategory}
        </Link>
        {' / '}
        {formattedSubcategory}
      </h1>

      {products.length === 0 ? (
        <p className="text-white/60">No products found in this subcategory.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product: any) => {
            let img =
              typeof product.imageUrl === 'string'
                ? product.imageUrl
                : product.imageUrl?.[0];
            if (!img && product.variants?.length > 0) {
              img = product.variants[0].imageUrl || '';
            }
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
                  const minD = (product.variantMinPrice * (1 - discount / 100)).toFixed(2);
                  const maxD = (product.variantMaxPrice * (1 - discount / 100)).toFixed(2);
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
                      {showFrom ? 'From ' : ''}${discountPrice(displayPrice, discount)}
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
                  src={img}
                  alt={name(product)}
                  width={400}
                  height={300}
                  className="object-cover h-48 w-full"
                  loading="eager"
                />
                <div className="card-body p-4">
                  <h2 className="card-title text-base">
                    {name(product)}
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
      )}
    </div>
  );
}
