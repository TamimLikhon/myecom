import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import MsgShower from '@/components/MsgShower';
import Link from 'next/link';
import MenuItem from '@/components/MenuItem';
import { MdCategory, MdCheckCircleOutline, MdDisabledVisible, MdNewspaper, MdSignalCellularNoSim } from 'react-icons/md';
import { RiAdminFill } from 'react-icons/ri';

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
                    <Link href={'/moderator-controls/inventory'}>
                        <MenuItem Icon={MdSignalCellularNoSim} Title={'Inventory'} />
                    </Link>
                </div>
            </div>
        );
    }
    return <MsgShower msg={'You are not authorized'} />;
}
