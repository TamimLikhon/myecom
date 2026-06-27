import DeleteCategory from '@/components/DeleteCateogry';
import UpdateCategory from '@/components/UpdateCategory';

export default function CategoryDetailPage() {
	return (
		<div className="flex flex-col lg:flex-row gap-8 justify-center items-start p-8">
            <div className="flex-1 w-full max-w-2xl">
			    <UpdateCategory />
            </div>
            <div className="flex-1 w-full max-w-md mt-16">
			    <DeleteCategory />
            </div>
		</div>
	);
}
