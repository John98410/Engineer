'use client';

import useSWR from 'swr';
import { useSession } from 'next-auth/react';
import { useMemo, useState } from 'react';
import TransactionChart from '@/components/TransactionChart';

const fetcher = (u: string) => fetch(u).then(r => r.json());
const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function getYearOptions(range = 6) {
  const y0 = new Date().getFullYear();
  return Array.from({ length: range }, (_, i) => y0 - i);
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const isAdmin = (session?.user as any)?.role === 'admin';

  const [userId, setUserId] = useState<string>('');
  const [year, setYear] = useState<number>(new Date().getFullYear());

  const summaryUrl = useMemo(() => {
    const qs = new URLSearchParams();
    qs.set('year', String(year));
    if (isAdmin && userId) qs.set('userId', userId);
    return `/api/transactions/summary?${qs.toString()}`;
  }, [isAdmin, userId, year]);

  const { data: summary } = useSWR<{ period: string; total: number }[]>(summaryUrl, fetcher);
  const { data: users } = useSWR<any[]>(isAdmin ? '/api/users' : null, fetcher);

  const byKey = new Map<string, number>();
  (summary || []).forEach(r => {
    const [y, m] = r.period.split('-').map(s => parseInt(s, 10));
    if (y === year) byKey.set(r.period, r.total);
  });
  const chartData = Array.from({ length: 12 }, (_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, '0')}`;
    return { period: MONTH_LABELS[i], total: byKey.get(key) ?? 0 };
  });

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">Dashboard</h1>

        <div className="ml-auto flex items-end gap-3 flex-wrap">
          <div>
            <label className="block text-xs mb-1 text-gray-600">Year</label>
            <select className="input" value={year} onChange={e => setYear(parseInt(e.target.value, 10))}>
              {getYearOptions(6).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          {isAdmin && (
            <div>
              <label className="block text-xs mb-1 text-gray-600">User</label>
              <select className="input" value={userId} onChange={e => setUserId(e.target.value)}>
                <option value="">All users</option>
                {(users || []).map(u => (
                  <option key={u._id} value={u._id}>
                    {u.name || u.email}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <TransactionChart data={chartData} />
      </div>
    </div>
  );
}
