import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import MsgShower from '@/components/MsgShower';
import EditForm from '@/components/InvEditForm';
import type { Subcategory } from '../../../types/_types';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditInventoryPage({ params }: PageProps) {
  const session = await getServerSession(authOptions);

  if (!session) redirect('/login');
  if (session.user?.role !== 'admin') return <MsgShower msg='You are not admin!' />;

  const { id } = await params;
  const token = session.user?.expressToken;
  const headers = { Authorization: `Bearer ${token}` };
  const api = process.env.NEXT_PUBLIC_API_URL;

  const [prodRes, catRes] = await Promise.all([
    fetch(`${api}/api/inventory/${id}`, { headers, cache: 'no-store' }),
    fetch(`${api}/api/categories/all-categories`, { headers, cache: 'no-store' }),
  ]);
  const [prod, cats] = await Promise.all([prodRes.json(), catRes.json()]);

  if (!prod.success) return <MsgShower msg={prod.message || 'Product not found'} />;

  const catId = typeof prod.data.category === 'string'
    ? prod.data.category
    : (prod.data.category?._id ?? '');

  let initialSubcategories: Subcategory[] = [];
  if (catId) {
    const subRes = await fetch(`${api}/api/subcategories/by-category/${catId}`, { headers, cache: 'no-store' });
    const subData = await subRes.json();
    if (subData.success) initialSubcategories = subData.data;
  }

  return (
    <EditForm
      id={id}
      product={prod.data}
      categories={cats.data ?? []}
      initialSubcategories={initialSubcategories}
    />
  );
}
