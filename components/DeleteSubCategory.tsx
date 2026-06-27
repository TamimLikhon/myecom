'use client';

import { apiFetch } from '@/lib/api';
import DeleteConfirmer from '@/components/DeleteConfirmer';
import Loader from '@/components/Loader';
import { useSession } from 'next-auth/react';
import { useParams, useRouter} from 'next/navigation';

export default function DeleteSubcategory() {
    const params = useParams<{ subcategoryId: string }>();
    const { status, data: session } = useSession();
    const router = useRouter();
    const token = (session?.user as any)?.expressToken;
    if (session?.user?.role != "admin"){
        router.push("/")
    }

    if ( status === 'loading') {
        return <Loader />;
    }
    return (
        <DeleteConfirmer
            ModelType={'Subcategory'}
            deleteAction={async () => {
                await apiFetch(`/api/subcategories/delete-subcategory/${params.subcategoryId}`, { method: 'DELETE', token });
            }}
        />
    );
}
