import { getToken } from 'next-auth/jwt';
import { cookies } from 'next/headers';

export async function verifySuperAdmin() {
  const cookieStore = await cookies();
  const token = await getToken({
    req: { cookies: cookieStore } as any,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token || token.role !== 'superadmin') {
    throw new Error('Unauthorized: superadmin access required');
  }

  return token;
}
