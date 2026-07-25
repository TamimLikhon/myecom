'use client';

import { signIn } from 'next-auth/react';
import Image from 'next/image';
import Link from 'next/link';

export default function SigninBtn() {
	return (
		<div className='flex flex-col items-center justify-center text-white'>
			<div className='shadow-lg shadow-slate-900 rounded-lg p-8 max-w-md w-full text-center'>
				<div className='mb-6'>
					<Image
						src={'/logo.png'}
						alt='Logo'
						width={80}
						height={80}
						className='mx-auto rounded-full'
					/>
				</div>
				<h1 className='text-3xl font-semibold mb-4'>Welcome Back!</h1>
				<p>Sign in to access your account and start your journey.</p>

				<button
					onClick={() => signIn('google')}
					className='inline-flex items-center gap-3 rounded-lg pl-3 pr-1 py-1 mt-6 hover:shadow-xl transition'>
					<Image
						src={'/google.webp'}
						width={24}
						height={24}
						alt='Google logo'
					/>
					<span className='bg-blue-500 text-white px-5 py-2.5 rounded-md font-medium'>
						Sign in with Google
					</span>
				</button>

				<div className='mt-6 text-sm text-gray-400'>
					By signing, you agree to{' '}
					<Link href={'/terms-of-service'} className='text-blue-500 hover:underline'>
						Terms of Service
					</Link>{' '}
					and{' '}
					<Link href={'/privacy'} className='text-blue-500 hover:underline'>
						Privacy Policy
					</Link>
				</div>
			</div>
		</div>
	);
}
