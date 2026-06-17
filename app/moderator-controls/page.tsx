import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import MsgShower from '@/components/MsgShower';
import Link from 'next/link';
import MenuItem from '@/components/MenuItem';
import { MdCheckCircleOutline } from 'react-icons/md';

export default async function ModeratorControls() {
    const session = await getServerSession(authOptions);

    if (session?.user?.role === 'moderator') {
        return (
            <div className='mx-auto ml-8'>
                <h2 className='py-4 font-bold text-2xl text-white'>Controls</h2>
                <div className='py-4 flex flex-wrap justify-evenly last:justify-stretch'>
                    <Link href={'/moderator-controls/sales-ledger'}>
                        <MenuItem Icon={MdCheckCircleOutline} Title={'Sales Ledger'} />
                    </Link>
                </div>
            </div>
        );
    }
    return <MsgShower msg={'You are not authorized'} />;
}
