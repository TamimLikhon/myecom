import ProductDetailClient, { type ProductParent } from '@/components/ProductDetailClient';

interface Attribute {
  key: string;
  value: string;
}

interface Variant {
  _id: string;
  name?: string;
  price: number;
  salePrice?: number;
  quantity: number;
  imageUrl: string;
  attributes?: Attribute[];
}

interface Specification {
  key: string;
  value: string;
}

interface RawProduct {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  brand?: string;
  price?: number;
  basePrice?: number;
  salePrice?: number;
  quantity?: number;
  category?: { name: string };
  subcategory?: { name: string };
  imageUrl?: string;
  hasVariants?: boolean;
  specifications?: Specification[];
  activeOffer?: {
    offerName: string;
    discountPercentage: number;
    offerstartDate: string;
    offerendDate: string;
  };
  variants?: Array<{
    _id?: string;
    name?: string;
    price?: number;
    salePrice?: number;
    quantity?: number;
    imageUrl?: string[] | string;
    attributes?: Attribute[];
  }>;
}

interface ProductData {
  parent: ProductParent;
  variants: Variant[];
}

const fetchProduct = async (slug: string): Promise<ProductData | null> => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/products/slug/${slug}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const product = json.data as RawProduct | undefined;
    if (!product) return null;

    const variants: Variant[] = (product.variants || []).map((v, i) => {
      const raw = v.imageUrl;
      let imageUrl = '';
      if (typeof raw === 'string' && raw) imageUrl = raw;
      else if (Array.isArray(raw) && raw.length > 0) imageUrl = raw[0] || '';
      else if (product.imageUrl) imageUrl = product.imageUrl;
      return {
        _id: v._id || `variant-${i}`,
        name: v.name,
        price: v.price ?? 0,
        salePrice: v.salePrice,
        quantity: v.quantity ?? 0,
        imageUrl,
        attributes: v.attributes || [],
      };
    });

    const parent: ProductParent = {
      _id: product._id,
      name: product.name,
      description: product.description || '',
      brand: product.brand,
      price: product.price,
      basePrice: product.basePrice,
      salePrice: product.salePrice,
      quantity: product.quantity,
      category: product.category || { name: '' },
      subcategory: product.subcategory,
      imageUrl: product.imageUrl || '',
      hasVariants: product.hasVariants || false,
      specifications: product.specifications || [],
      activeOffer: product.activeOffer,
    };

    return { parent, variants };
  } catch {
    return null;
  }
};

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchProduct(slug);

  if (!data || !data.parent) {
    return (
      <div className='min-h-[60vh] flex items-center justify-center'>
        <p className='text-lg text-slate-500'>Product not found.</p>
      </div>
    );
  }

  return <ProductDetailClient parent={data.parent} variants={data.variants} />;
}
