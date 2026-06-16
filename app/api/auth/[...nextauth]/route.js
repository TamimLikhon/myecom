import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';

export const authOptions = {
	providers: [
		GoogleProvider({
			clientId: process.env.GOOGLE_CLIENT_ID,
			clientSecret: process.env.GOOGLE_CLIENT_SECRET,
			authorization: {
				params: {
					prompt: 'consent',
					access_type: 'offline',
					response_type: 'code',
				},
			},
			profile(profile) {
				return {
					id: profile.sub,
					name: profile.name,
					email: profile.email,
					image: profile.picture,
					role: profile.role ?? 'user',
				};
			},
		}),
	],
	callbacks: {
		async signIn({ user, account }) {
			if (account.provider === 'google') {
				const { name, email, image } = user;

				try {
					const res = await fetch(
						`${process.env.NEXT_PUBLIC_API_URL}/api/auth/google`,
						{
							method: 'POST',
							headers: { 'Content-Type': 'application/json' },
							body: JSON.stringify({ name, email, image }),
						}
					);
					const data = await res.json();

					if (res.ok && data.success) {
						user.mongoId = data.data._id;
						user.role = data.data.role;
						if (data.token) {
							user.expressToken = data.token;
						}
						return user;
					}
				} catch (error) {
					console.error('Google auth failed:', error.message);
				}
			}
			return null;
		},
		async jwt({ token, user }) {
			if (user) {
				token.mongoId = user.mongoId;
				token.role = user.role;
				token.expressToken = user.expressToken;
			}
			return token;
		},
		async session({ session, token }) {
			if (session?.user) {
				session.user.mongoId = token.mongoId;
				session.user.role = token.role;
				session.user.expressToken = token.expressToken;
			}
			return session;
		},
	},
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
