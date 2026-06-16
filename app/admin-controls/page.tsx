import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import MsgShower from '@/components/MsgShower';
import Link from 'next/link';
import MenuItem from '@/components/MenuItem';
import { MdCategory, MdStore, MdSubdirectoryArrowRight } from 'react-icons/md';
import { RiAdminFill } from 'react-icons/ri';

export default async function AdminControls() {
	const session = await getServerSession(authOptions);

	if (session?.user?.role === 'admin' || session?.user?.role === 'superadmin') {
		return (
			<div className='mx-auto ml-8'>
				<h2 className='py-4 font-bold text-2xl text-white'>Controls</h2>
				<div className='py-4 flex flex-wrap justify-evenly last:justify-stretch'>
					{session?.user?.role === 'superadmin' && (
						<Link href={'/admin-controls/admin-create-delete'}>
							<MenuItem Icon={RiAdminFill} Title={'Manage Admins'} />
						</Link>
					)}
					<Link href={'/admin-controls/categories'}>
						<MenuItem Icon={MdCategory} Title={'Categories'} />
					</Link>
					<Link href={'/admin-controls/subcategories'}>
						<MenuItem Icon={MdSubdirectoryArrowRight} Title={'Subcategories'} />
					</Link>
					<Link href={'/admin-controls/inventory'}>
						<MenuItem Icon={MdStore} Title={'Products'} />
					</Link>
				</div>
			</div>
		);
	}
	return <MsgShower msg={'You are not authorized'} />;
}
