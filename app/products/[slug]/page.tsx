import ProductDetailClient from '@/components/ProductDetailClient';

interface Variant {
  _id: string;
  productName: string;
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
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const json = await res.json();
      return json.data;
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
