'use client';
import { usePathname } from 'next/navigation';
import Topbar from './Topbar';
import Sidebar from './Sidebar';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuth = pathname?.startsWith('/login') || pathname?.startsWith('/register');
  if (isAuth) return <>{children}</>;
  return (
    <div>
      <Topbar />
      <Sidebar />
      <div className="pt-14 pl-60 min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto p-4">{children}</div>
      </div>
    </div>
  );
}
