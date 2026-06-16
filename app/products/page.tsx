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

export default async function ProductsPage() {
  const products = await fetchAllProducts();

  return (
    <div className='max-w-7xl mx-auto px-5 py-10 sm:px-8'>
      <h1 className='text-3xl font-bold mb-8'>All Products</h1>

      {products.length === 0 ? (
        <p className='text-white/60'>No products available yet.</p>
      ) : (
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'>
          {products.map((product: any) => {
            const img = typeof product.imageUrl === 'string' ? product.imageUrl : product.imageUrl?.[0];
            return (
            <Link
              key={product._id}
              href={`/products/${productSlug(product)}`}
              className='card bg-slate-800/60 backdrop-blur border border-white/10 hover:border-white/30 transition shadow-lg'
            >
                <Image
                  src={img}
                  alt={productName(product)}
                  width={400}
                  height={300}
                  className='object-cover h-48 w-full'
                />
              <div className='card-body p-4'>
                <h2 className='card-title text-base'>{productName(product)}</h2>
                <p className='text-emerald-400 font-semibold'>${product.price}</p>
              </div>
            </Link>
          )})}
        </div>
      )}
    </div>
  );
}
