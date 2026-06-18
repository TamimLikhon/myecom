import ProductDetailClient from '@/components/ProductDetailClient';

interface Variant {
  _id: string;
  price: number;
  quantity: number;
  imageUrl: string;
  variationAttributes: Record<string, string>;
  activeOffer?: { discountPercentage: number };
}

interface Specification {
  name: string;
  value: string;
}

interface ProductParent {
  _id: string;
  productName: string;
  description: string;
  shortDescription: string;
  price: number;
  category: { name: string };
  imageUrl: string;
  isParent: boolean;
  specifications: Specification[];
  colorImages?: { color: string; urls: string[] }[];
  storages?: string[];
  regions?: string[];
  activeOffer?: {
    offerName: string;
    discountPercentage: number;
    offerstartDate: string;
    offerendDate: string;
  };
}

interface ProductData {
  parent: ProductParent;
  variants: Variant[];
}

const fetchProduct = async (slug: string): Promise<ProductData | null> => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/inventory/${slug}`,
      { cache: 'no-store' }//3600
    );
    if (res.ok) {
      const json = await res.json();
      const product = json.data;
      if (!product) return null;

      const variants: Variant[] = (product.variants || []).map((v: any, i: number) => ({
        _id: v._id || `variant-${i}`,
        price: v.price || 0,
        quantity: v.quantity || 0,
        imageUrl: v.imageUrl || product.imageUrl,
        variationAttributes: {
          ...(v.name ? { Name: v.name } : {}),
          ...(v.color ? { Color: v.color } : {}),
          ...(v.storage ? { Storage: v.storage } : {}),
        },
        activeOffer: product.activeOffer,
      }));

      const parent: ProductParent = {
        _id: product._id,
        productName: product.productName,
        description: product.description || '',
        shortDescription: '',
        price: product.price || 0,
        category: product.category || { name: '' },
        imageUrl: product.imageUrl || '',
        isParent: !!product.variantstatus,
        specifications: product.specifications || [],
        activeOffer: product.activeOffer,
      };

      return { parent, variants };
    }
    return null;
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
      <div className="min-h-[60vh] flex items-center justify-center">
        <p className="text-lg text-slate-500">Product not found.</p>
      </div>
    );
  }

  return <ProductDetailClient parent={data.parent} variants={data.variants} />;
}
