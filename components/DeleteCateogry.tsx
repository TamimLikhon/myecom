'use client';

import { apiFetch } from '@/lib/api';
import DeleteConfirmer from '@/components/DeleteConfirmer';
import Loader from '@/components/Loader';
import { useSession } from 'next-auth/react';
import { useParams, useRouter } from 'next/navigation';

export default function DeleteCategory() {
    const params = useParams<{ categoryId: string }>();
    const { status, data: session } = useSession();
    const router = useRouter();
    const token = (session?.user as any)?.expressToken;

    if (session?.user?.role !== 'admin') {
        router.replace('/');
    }

    if (status === 'loading') {
        return <Loader />;
    }
    return (
        <DeleteConfirmer
            ModelType={'Category'}
            deleteAction={async () => {
                await apiFetch(`/api/categories/delete-category/${params.categoryId}`, { method: 'DELETE', token });
            }}
        />
    );
}
