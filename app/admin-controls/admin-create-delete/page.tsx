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
import { FiTrash2, FiUserPlus, FiUsers } from 'react-icons/fi';
import { RiAdminFill } from 'react-icons/ri';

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

	const getRoleBadge = (role: string) => {
		if (role === 'superAdmin')
			return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">Super Admin</span>;
		return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Admin</span>;
	};

	return (
		<div className="min-h-screen bg-white">
			<div className="max-w-5xl mx-auto px-6 py-10">
				{/* Page Header */}
				<div className="flex items-center gap-4 mb-10 pb-6 border-b border-gray-100">
					<div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-blue-50">
						<RiAdminFill className="text-blue-600 w-6 h-6" />
					</div>
					<div>
						<h1 className="text-2xl font-bold text-gray-900">Manage Admins</h1>
						<p className="text-sm text-gray-500 mt-0.5">Grant or revoke admin roles</p>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* Create Admin Form */}
					<div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
						<div className="flex items-center gap-3 mb-6">
							<div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50">
								<FiUserPlus className="text-blue-600 w-4 h-4" />
							</div>
							<h2 className="text-lg font-semibold text-gray-900">Assign Admin Role</h2>
						</div>
						<form onSubmit={handleCreate} className="flex flex-col gap-4">
							<Input
								labelAttr="User Email"
								typeAttr="email"
								nameAttr="email"
								placeholderAttr="Enter user email address"
								classAttr="w-full"
								requiredAttr={true}
								errorAttr=""
							/>
							<Select
								labelAttr="Role"
								nameAttr="role"
								classAttr="w-full"
								placeholderAttr="Select a role"
								requiredAttr={true}
								errorAttr=""
								optionsAttr={['admin', 'superAdmin']}
							/>
							<div className="mt-2">
								<SubmitButton />
							</div>
						</form>
					</div>

					{/* Admins List */}
					<div className="flex flex-col gap-4">
						<div className="flex items-center gap-3 mb-2">
							<div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-100">
								<FiUsers className="text-gray-600 w-4 h-4" />
							</div>
							<h2 className="text-lg font-semibold text-gray-900">
								Current Admins
								{adminData.length > 0 && (
									<span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
										{adminData.length}
									</span>
								)}
							</h2>
						</div>

						{adminData.length === 0 ? (
							<div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 text-center">
								<FiUsers className="w-10 h-10 text-gray-300 mx-auto mb-3" />
								<p className="text-gray-500 text-sm">No admins found</p>
							</div>
						) : (
							adminData.map((item) => (
								<div
									key={item._id}
									className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex items-center justify-between gap-4 hover:shadow-md transition-shadow">
									<div className="flex flex-col gap-1 min-w-0">
										<p className="text-gray-900 font-semibold text-sm truncate">{item.name}</p>
										<p className="text-gray-500 text-xs truncate">{item.email}</p>
										<div className="mt-1">{getRoleBadge(item.role)}</div>
									</div>
									<button
										className="flex-shrink-0 flex items-center justify-center w-9 h-9 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
										title={`Remove admin: ${item.name}`}
										onClick={async () => {
											await apiFetch('/api/admin/demote', {
												method: 'PUT',
												body: JSON.stringify({ email: item.email }),
											});
											router.replace('/admin-controls');
										}}>
										<FiTrash2 className="w-4 h-4" />
									</button>
								</div>
							))
						)}
					</div>
				</div>
			</div>
		</div>
	);
}
