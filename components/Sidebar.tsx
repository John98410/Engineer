'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useState } from 'react';

const NavLink = ({ href, label, isCollapsed, icon }: { 
  href: string; 
  label: string; 
  isCollapsed: boolean;
  icon: React.ReactNode;
}) => {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link 
      href={href} 
      className={`block px-3 py-2 rounded-lg hover:bg-gray-100 transition-all duration-200 ${
        active ? 'bg-gray-100 font-medium' : ''
      } ${isCollapsed ? 'text-center' : ''}`}
      title={isCollapsed ? label : undefined}
    >
      <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'}`}>
        <div className="flex-shrink-0">
          {icon}
        </div>
        {!isCollapsed && <span>{label}</span>}
      </div>
    </Link>
  );
};

export default function Sidebar({ isCollapsed, onToggle }: { isCollapsed: boolean; onToggle: () => void }) {
  const { data } = useSession();
  const role = (data?.user as any)?.role;
  
  return (
    <aside className={`fixed top-14 left-0 bottom-0 border-r bg-white z-30 overflow-y-auto transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-60'
    }`}>
      {/* Toggle Button */}
      <div className="p-3 border-b">
        <button
          onClick={onToggle}
          className="w-full p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200 flex items-center justify-center"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          )}
        </button>
      </div>
      
      <nav className="p-3 space-y-1">
        <NavLink 
          href="/dashboard" 
          label="Dashboard" 
          isCollapsed={isCollapsed}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5a2 2 0 012-2h4a2 2 0 012 2v6H8V5z" />
            </svg>
          }
        />
        <NavLink 
          href="/accounts" 
          label="Accounts" 
          isCollapsed={isCollapsed}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <NavLink 
          href="/transactions" 
          label="Transactions" 
          isCollapsed={isCollapsed}
          icon={
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          }
        />
        {role === 'admin' && (
          <NavLink 
            href="/users" 
            label="Users" 
            isCollapsed={isCollapsed}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
          }
        />
        )}
      </nav>
    </aside>
  );
}
