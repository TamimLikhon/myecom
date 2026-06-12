'use client';

import { SessionProvider, useSession } from 'next-auth/react';
import React, { useEffect, useRef } from 'react';

function SessionSync() {
	const { data: session, status } = useSession();
	const syncedRef = useRef(false);
	const wasAuthenticatedRef = useRef(false);

	useEffect(() => {
		if (
			status === 'authenticated' &&
			!syncedRef.current &&
			session?.user?.expressToken
		) {
			syncedRef.current = true;
			wasAuthenticatedRef.current = true;
			fetch('/api/auth/sync-cookie', { method: 'POST' });
		}

		if (status === 'unauthenticated' && wasAuthenticatedRef.current) {
			wasAuthenticatedRef.current = false;
			syncedRef.current = false;
			fetch('/api/auth/clear-cookie', { method: 'POST' });
		}
	}, [status, session]);

	return null;
}

interface Props {
	children: React.ReactNode;
}

export function NextAuthProvider({ children }: Props) {
	return (
		<SessionProvider>
			<SessionSync />
			{children}
		</SessionProvider>
	);
}
