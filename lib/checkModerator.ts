import { getToken } from 'next-auth/jwt';
import { cookies } from 'next/headers';


export async function verifyModerator() {
  const cookieStore = await cookies();
  const token = await getToken({
    req: { cookies: cookieStore } as any,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token || (token.role !== 'moderator')) {
    throw new Error('Unauthorized: moderator access required');
  }

  return token;
}
