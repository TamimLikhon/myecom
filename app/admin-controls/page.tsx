import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import MsgShower from '@/components/MsgShower';
import Link from 'next/link';
import MenuItem from '@/components/MenuItem';
import { MdCategory, MdLocalOffer, MdStore, MdSubdirectoryArrowRight } from 'react-icons/md';
import { FiSettings } from 'react-icons/fi';

export default async function AdminControls() {
	const session = await getServerSession(authOptions);

	if (session?.user?.role === 'admin') {
		return (
			<>
					{/* Page Header */}
					<div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-100">
						<div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50">
							<FiSettings className="text-blue-600 w-6 h-6" />
						</div>
						<div>
							<h1 className="text-2xl font-bold text-gray-900">Admin Controls</h1>
							<p className="text-sm text-gray-500 mt-0.5">Manage your store settings and inventory</p>
						</div>
					</div>

					{/* Menu Grid */}
					<div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
						<Link href={'/admin-controls/categories'} className="focus:outline-none">
							<MenuItem Icon={MdCategory} Title={'Categories'} />
						</Link>
						<Link href={'/admin-controls/subcategories'} className="focus:outline-none">
							<MenuItem Icon={MdSubdirectoryArrowRight} Title={'Subcategories'} />
						</Link>
						<Link href={'/admin-controls/inventory'} className="focus:outline-none">
							<MenuItem Icon={MdStore} Title={'Inventory'} />
						</Link>
						<Link href={'/admin-controls/offers'} className="focus:outline-none">
							<MenuItem Icon={MdLocalOffer} Title={'Offers'} />
						</Link>
					</div>
			</>
		);
	}
	return <MsgShower msg={'You are not authorized'} />;
}
