import DeleteSubcategory from '@/components/DeleteSubCategory';
import UpdateSubcategory from '@/components/UpdateSubCategory';

export default function SubcategoryDetailPage() {
	return (
		<div className="flex flex-col lg:flex-row gap-8 justify-center items-start p-8">
            <div className="flex-1 w-full max-w-2xl">
			    <UpdateSubcategory />
            </div>
            <div className="flex-1 w-full max-w-md mt-16">
			    <DeleteSubcategory />
            </div>
		</div>
	);
}
