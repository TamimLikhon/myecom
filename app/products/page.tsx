import Image from 'next/image';
import Link from 'next/link';

const fetchAllProducts = async () => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/inventory`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.products || [];
};

function productSlug(product: any) {
  if (product.slug) return product.slug;
  const name = product.productName || product.title || '';
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function productName(product: any) {
  return product.productName || product.title || '';
}

function discountPrice(originalPrice: number, discountPercentage: number) {
  return (originalPrice * (1 - discountPercentage / 100)).toFixed(2);
}

export default async function ProductsPage() {
  const products = await fetchAllProducts();

  return (
    <div className="max-w-7xl mx-auto px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-bold mb-8">All Products</h1>

      {products.length === 0 ? (
        <p className="text-white/60">No products available yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product: any) => {
            const img =
              typeof product.imageUrl === 'string'
                ? product.imageUrl
                : product.imageUrl?.[0];
            const showFrom =
              product.isParent &&
              product.variantMinPrice != null;
            const displayPrice = showFrom
              ? product.variantMinPrice
              : product.price;

            return (
              <Link
                key={product._id}
                href={`/products/${productSlug(product)}`}
                className="card bg-slate-800/60 backdrop-blur border border-white/10 hover:border-white/30 transition shadow-lg"
              >
                <Image
                  src={img}
                  alt={productName(product)}
                  width={400}
                  height={300}
                  className="object-cover h-48 w-full"
                />
                <div className="card-body p-4">
                  <h2 className="card-title text-base">
                    {productName(product)}
                  </h2>
                  {product.variantCount > 0 && (
                    <p className="text-xs text-base-content/50 -mt-1">
                      {product.variantCount} variant
                      {product.variantCount !== 1 ? 's' : ''}
                    </p>
                  )}
                  {product.activeOffer ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-base-content/50">
                        {showFrom ? 'From ' : ''}
                      </span>
                      <p className="text-emerald-400 font-semibold">
                        $
                        {discountPrice(
                          displayPrice,
                          product.activeOffer.discountPercentage
                        )}
                      </p>
                      <p className="text-white/40 text-sm line-through">
                        ${displayPrice}
                      </p>
                      <span className="badge badge-xs bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                        {product.activeOffer.discountPercentage}% OFF
                      </span>
                    </div>
                  ) : (
                    <p className="text-emerald-400 font-semibold">
                      {showFrom ? `From $${displayPrice}` : `$${displayPrice}`}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
