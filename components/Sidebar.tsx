'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';

const NavLink = ({ href, label }: { href: string; label: string }) => {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link href={href} className={`block px-3 py-2 rounded-lg hover:bg-gray-100 ${active ? 'bg-gray-100 font-medium' : ''}`}>
      {label}
    </Link>
  );
};

export default function Sidebar() {
  const { data } = useSession();
  const role = (data?.user as any)?.role;
  return (
    <aside className="fixed top-14 left-0 bottom-0 w-60 border-r bg-white z-30 overflow-y-auto">
      <nav className="p-3 space-y-1">
        <NavLink href="/dashboard" label="Dashboard" />
        <NavLink href="/accounts" label="Accounts" />
        <NavLink href="/transactions" label="Transactions" />
        {role === 'admin' && <NavLink href="/users" label="Users" />}
      </nav>
    </aside>
  );
}
