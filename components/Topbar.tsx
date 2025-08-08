'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';

export default function Topbar() {
  const { data } = useSession();
  const user = data?.user;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  const initials = (user?.name || user?.email || 'U')
    .split('@')[0]
    .split(' ')
    .map((s: string) => s[0]?.toUpperCase())
    .slice(0, 2)
    .join('');

  return (
    <header className="fixed top-0 left-0 right-0 h-14 border-b bg-white z-40">
      <div className="mx-auto h-full px-4 flex items-center gap-3">
        <Link href="/dashboard" className="flex items-center gap-2">
          <Image src="/logo-engineers.svg" alt="Engineers" width={150} height={36} priority />
        </Link>

        <div className="ml-auto flex items-center gap-4" ref={ref}>
          <div className="relative">
            <button
              className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold select-none"
              onClick={() => setOpen(v => !v)}
              aria-haspopup="menu"
              aria-expanded={open}
            >
              {user?.image ? (
                <Image src={user.image} alt="Avatar" width={36} height={36} className="rounded-full" />
              ) : (
                <span>{initials || 'U'}</span>
              )}
            </button>
            {open && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-40 rounded-xl border bg-white shadow-lg overflow-hidden"
              >
                <Link
                  href="/profile"
                  className="block px-3 py-2 hover:bg-gray-100 text-sm"
                  onClick={() => setOpen(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={() => { setOpen(false); signOut(); }}
                  className="block w-full text-left px-3 py-2 hover:bg-gray-100 text-sm"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
