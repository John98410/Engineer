'use client';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import Topbar from './Topbar';
import Sidebar from './Sidebar';
import Footer from './Footer';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const isAuth = pathname?.startsWith('/login') || pathname?.startsWith('/register');
  
  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };
  
  if (isAuth) return <>{children}</>;
  return (
    <div className="flex flex-col min-h-screen">
      <Topbar />
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
      <div className={`flex-1 pt-14 bg-gray-50 transition-all duration-300 ${
        isSidebarCollapsed ? 'pl-16' : 'pl-60'
      }`}>
        <div className="max-w-6xl mx-auto p-4 pb-8">{children}</div>
      </div>
      <Footer />
    </div>
  );
}
