import DeleteOffer from '@/components/DeleteOffer';
import UpdateOffer from '@/components/UpdateOffer';

export default function OfferDetailPage() {
	return (
		<div className="flex flex-col lg:flex-row gap-8 justify-center items-start p-8">
            <div className="flex-1 w-full max-w-2xl">
			    <UpdateOffer />
            </div>
            <div className="flex-1 w-full max-w-md mt-16">
			    <DeleteOffer />
            </div>
		</div>
	);
}
