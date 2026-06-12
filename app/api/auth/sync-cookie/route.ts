import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { NextResponse } from 'next/server';

export async function POST() {
	const session = await getServerSession(authOptions);

	if (!session?.user?.expressToken) {
		return NextResponse.json({ synced: false }, { status: 401 });
	}

	const token = session.user.expressToken;
	const response = NextResponse.json({ synced: true });

	response.cookies.set('Authorization', `Bearer ${token}`, {
		httpOnly: process.env.NODE_ENV === 'production',
		secure: process.env.NODE_ENV === 'production',
		path: '/',
		maxAge: 8 * 3600,
		sameSite: 'lax',
	});

	return response;
}
