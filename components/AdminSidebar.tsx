'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  MdCategory,
  MdLocalOffer,
  MdStore,
  MdSubdirectoryArrowRight,
  MdDashboard,
} from 'react-icons/md';
import type { IconType } from 'react-icons';

interface NavItem {
  href: string;
  label: string;
  Icon: IconType;
  exact?: boolean;
}

const navItems: NavItem[] = [
  { href: '/admin-controls', label: 'Dashboard', Icon: MdDashboard, exact: true },
  { href: '/admin-controls/categories', label: 'Categories', Icon: MdCategory },
  { href: '/admin-controls/subcategories', label: 'Subcategories', Icon: MdSubdirectoryArrowRight },
  { href: '/admin-controls/inventory', label: 'Inventory', Icon: MdStore },
  { href: '/admin-controls/offers', label: 'Offers', Icon: MdLocalOffer },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <nav className='bg-white border border-gray-200 rounded-2xl p-3 shadow-sm'>
      <ul className='flex flex-col gap-1'>
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600 pl-2'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 border-l-4 border-transparent'
                }`}
              >
                <item.Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
