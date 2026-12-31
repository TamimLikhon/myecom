'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { FaBars, FaBook, FaChartLine, FaEye, FaHome } from 'react-icons/fa';
import { CgProfile } from 'react-icons/cg';
import { useSession } from 'next-auth/react';
import { BiGitCompare } from 'react-icons/bi';

export default function Navbar() {
	const pathname = usePathname();
	const router = useRouter();
	const { status, data: session } = useSession();
	return (
		<div className='z-30 sticky top-0'>
			<div className='w-full flex justify-between h-16 navbar bg-[#0f172a]! text-white'>
				<div>
					<Link href={'/'} className='text-xl flex items-center'>
						<Image
							src={'/zupmart.png'}
							alt='Logo'
							width={60}
							height={50}
						/>
						<span className='ml-2 text-xl'>
							Zup<span>Mart</span>
						</span>
					</Link>
				</div>
				<div className='hidden lg:flex'>
					<ul className='menu menu-horizontal'>
						<li>
							<Link
								href={'/'}
								className={`${
									pathname === '/' && 'bg-primary'
								} flex items-center`}>
								<FaHome className='mr-1' /> Home
							</Link>
						</li>
						<li>
							<Link
								href={'/products'}
								className={`${
									pathname.startsWith('/products') && 'bg-primary'
								} flex items-center`}>
								<FaBook className='mr-1' />
								Products
							</Link>
						</li>
						<li>
							<Link
								href={'/products/offers'}
								className={`${
									pathname === '/products/offers' && 'bg-primary'
								} flex items-center`}>
								<FaEye className='mr-1' />
								Offers
							</Link>
						</li>
						<li>
								<Link
								href={'/compare'}
								className={`${
									pathname === '/compare' && 'bg-primary'
								} flex items-center`}>
								<BiGitCompare className='mr-1' />
								Compare
							</Link>
						</li>
						<li>
							<Link
								href={'/products/trending'}
								className={`${
									pathname === '/products/trending' && 'bg-primary'
								} flex items-center`}>
								<FaChartLine className='mr-1' />
								Trending
							</Link>
						</li>
						{status === 'unauthenticated' && (
							<li>
								<Link
									href={'/profile'}
									className={`${
										pathname === '/profile' && 'bg-primary'
									} flex items-center`}>
									<CgProfile className='mr-1' />
									Profile
								</Link>
							</li>
						)}
						{status === 'authenticated' && (
							<div className='mr-5 sm:mr-1 flex items-center justify-center'>
								<Image
									className='rounded-full border-2 shadow-blackish mr-3'
									role='button'
									src={session?.user?.image}
									width={28}
									height={28}
									alt='Profile Picture'
									onClick={() => router.push('/profile')}
								/>
							</div>
						)}
					</ul>
				</div>
				<div className='flex-none lg:hidden'>
					<label
						htmlFor='my-drawer-3'
						aria-label='open sidebar'
						className='btn btn-square btn-ghost'>
						<FaBars />
					</label>
				</div>
			</div>
			<div className='drawer drawer-end z-20'>
				<input type='checkbox' id='my-drawer-3' className='drawer-toggle' />
				<div className='drawer-side'>
					<label
						htmlFor='my-drawer-3'
						aria-label='close sidebar'
						className='drawer-overlay'></label>
					<div className='menu p-4 w-80 min-h-full bg-base-200 flex flex-col gap-3'>
						<p>
							<label
								htmlFor='my-drawer-3'
								className='cursor-pointer hover:bg-base-100 h-10 flex items-center p-3 rounded-md'>
								<span
									className={`w-full text-lg flex items-center ${
										pathname === '/' && 'text-primary'
									}`}
									onClick={() => router.push('/')}>
									<FaHome className='mr-2' />
									Home
								</span>
							</label>
						</p>
						<p>
							<label
								htmlFor='my-drawer-3'
								className='cursor-pointer hover:bg-base-100 h-10 flex items-center p-3 rounded-md'>
								<span
									className={`w-full text-lg flex items-center ${
										pathname.startsWith('/products') && 'text-primary'
									}`}
									onClick={() => router.push('/products')}>
									<FaBook className='mr-2' />
									Products
								</span>
							</label>
						</p>
						<p>
							<label
								htmlFor='my-drawer-3'
								className='cursor-pointer hover:bg-base-100 h-10 flex items-center p-3 rounded-md'>
								<span
									className={`w-full text-lg flex items-center ${
										pathname === '/products/trending' && 'text-primary'
									}`}
									onClick={() => router.push('/products/trending')}>
									Trending
								</span>
							</label>
						</p>
						<p>
							<label
								htmlFor='my-drawer-3'
								className='cursor-pointer hover:bg-base-100 h-10 flex items-center p-3 rounded-md'>
								<span
									className={`w-full text-lg flex items-center ${
										pathname === '/compare' && 'text-primary'
									}`}
									onClick={() => router.push('/compare')}>
									<BiGitCompare className='mr-2' />
									Compare
								</span>
							</label>
						</p>
						<p>
							<label
								htmlFor='my-drawer-3'
								className='cursor-pointer hover:bg-base-100 h-10 flex items-center p-3 rounded-md'>
								<span
									className={`w-full text-lg flex items-center ${
										pathname === '/products/offers' && 'text-primary'
									}`}
									onClick={() => router.push('/products/offers')}>
									<FaEye className='mr-2' />
									Offers
								</span>
							</label>
						</p>
						<p>
							<label
								htmlFor='my-drawer-3'
								className='cursor-pointer hover:bg-base-100 h-10 flex items-center p-3 rounded-md'>
								<span
									className={`w-full text-lg flex items-center ${
										pathname === '/products/trending' && 'text-primary'
									}`}
									onClick={() => router.push('/products/trending')}>
									<FaChartLine className='mr-2' />
									Trending
								</span>
							</label>
						</p>
						<p>
							<label
								htmlFor='my-drawer-3'
								className='cursor-pointer hover:bg-base-100 h-10 flex items-center p-3 rounded-md'>
								<span
									className={`w-full text-lg flex items-center ${
										pathname === '/profile' && 'text-primary'
									}`}
									onClick={() => router.push('/profile')}>
									<CgProfile className='mr-2' />
									Profile
								</span>
							</label>
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}