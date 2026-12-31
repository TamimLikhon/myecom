import { getToken } from 'next-auth/jwt';
import { NextRequest, NextResponse } from 'next/server';

export async function proxy(req: NextRequest) {
	const token = await getToken({ req });
	const path = req.nextUrl.pathname;

	if (path.startsWith('/admin-controls')) {
		if (token?.role !== 'admin') {
			return NextResponse.redirect(new URL('/', req.url));
		}
	}else if (path.startsWith('/moderator-controls')) {
		if (token?.role !== 'moderator') {
			return NextResponse.redirect(new URL('/', req.url));
		}
	}else if (path.startsWith('/superadmin-controls')) {
		if (token?.role !== 'superadmin') {
			return NextResponse.redirect(new URL('/', req.url));
		}
	}

	return NextResponse.next();
}

export const config = {
	matcher: ['/admin-controls/:path*', '/moderator-controls/:path*', '/superadmin-controls/:path*'],
};
