'use client';

import { apiFetch } from '@/lib/api';
import Input from '@/components/Input';
import Loader from '@/components/Loader';
import MsgShower from '@/components/MsgShower';
import Select from '@/components/Select';
import SubmitButton from '@/components/SubmitButton';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { MdDelete } from 'react-icons/md';

interface Admin {
	_id: string;
	name: string;
	email: string;
	role: string;
}

export default function page() {
	const router = useRouter();
	const { status, data: session } = useSession();
	const [adminData, setAdminData] = useState<Admin[]>([]);

	const fetchAdmins = async () => {
		try {
			const res = await apiFetch<Admin[]>('/api/admin');
			if (res.success && res.data) {
				setAdminData(res.data);
			}
		} catch (error) {
			console.error(error);
		}
	};

	useEffect(() => {
		fetchAdmins();
	}, []);

	const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const form = e.currentTarget;
		const email = (form.elements.namedItem('email') as HTMLInputElement).value;
		const role = (form.elements.namedItem('role') as HTMLSelectElement).value;

		const res = await apiFetch('/api/admin/update-role', {
			method: 'PUT',
			body: JSON.stringify({ email, role }),
		});

		if (res.success) {
			router.push('/admin-controls');
		}
	};

	if (status === 'loading') {
		return <Loader />;
	}
	if (session?.user?.role !== 'superAdmin') {
		return <MsgShower msg={'You are not super admin!'} />;
	}
	return (
		<div className='grid place-items-center min-h-screen'>
			<form
				onSubmit={handleCreate}
				className='shadow-xl w-[90%] sm:w-145 p-8 mt-4 rounded-md flex flex-col gap-3 bg-base-100'>
				<h2 className='text-white font-bold text-2xl mb-4 self-center'>
					Create Admin
				</h2>
				<Input
				labelAttr='Email'
				typeAttr='email'
				nameAttr='email'
				placeholderAttr='User Email'
				classAttr='w-full'
				requiredAttr={true}
				errorAttr=''
				/>
				<Select
					labelAttr='Role'
					nameAttr='role'
					classAttr='w-full'
					placeholderAttr='Select Role'
					requiredAttr={true}
					errorAttr=''
					optionsAttr={['admin', 'superAdmin']}
				/>
				<div className='self-center mt-4'>
					<SubmitButton />
				</div>
			</form>
			<div className='mt-4 w-[90%] sm:w-[580]'>
				{adminData.length > 0 &&
					adminData.map((item) => {
						return (
							<div
								key={item?._id}
								className='my-4 flex flex-col bg-base-100 p-4 rounded-lg'>
								<MdDelete
									className='self-end text-red-400 cursor-pointer h-6 w-6'
									onClick={async () => {
										await apiFetch('/api/admin/demote', {
											method: 'PUT',
											body: JSON.stringify({ email: item.email }),
										});
										router.replace('/admin-controls');
									}}
								/>
								<h2>Name: {item?.name}</h2>
								<h2>Email: {item?.email}</h2>
								<h2>Role: {item?.role}</h2>
							</div>
						);
					})}
			</div>
		</div>
	);
}
