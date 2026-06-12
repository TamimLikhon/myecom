import { NextResponse } from 'next/server';

export async function POST() {
	const response = NextResponse.json({ cleared: true });

	response.cookies.set('Authorization', '', {
		httpOnly: process.env.NODE_ENV === 'production',
		secure: process.env.NODE_ENV === 'production',
		path: '/',
		maxAge: 0,
		sameSite: 'lax',
	});

	return response;
}
