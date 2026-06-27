import AdminSidePanel from '@/components/AdminSidePanel';
import React from 'react';
import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import MsgShower from '@/components/MsgShower';

export default async function AdminControlsLayout({ children }: { children: React.ReactNode }) {
	const session = await getServerSession(authOptions);

	if (session?.user?.role !== 'admin') {
		return <MsgShower msg={'You are not authorized'} />;
	}

	return (
		<div className="min-h-screen bg-gray-50 flex">
			<div className="max-w-7xl mx-auto w-full px-6 py-10 flex flex-col md:flex-row gap-8">
				{/* Persistent Sidebar */}
				<div className="w-full md:w-64 flex-shrink-0">
					<AdminSidePanel />
				</div>
				
				{/* Main Content Area */}
				<div className="flex-1 bg-white p-6 sm:p-8 rounded-2xl border border-gray-100 shadow-sm overflow-hidden min-h-[500px]">
					{children}
				</div>
			</div>
		</div>
	);
}
