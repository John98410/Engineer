'use client';

import useSWR from 'swr';
import { useSession } from 'next-auth/react';
import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/Modal';
import { Pencil, Trash2, CheckCircle, XCircle, Filter } from 'lucide-react';

type Tx = {
  _id: string;
  userId?: { _id: string; email?: string; name?: string };
  date: string;
  amount: number;
  description?: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  ownerEmail?: string;
  ownerName?: string;
};

const fetcher = (u: string) => fetch(u).then(r => r.json());

export default function TransactionsPage() {
  const { data: session } = useSession();
  const role = (session?.user as any)?.role as 'admin' | 'staff' | undefined;
  const isAdmin = role === 'admin';

  // Filters
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [userId, setUserId] = useState('');

  const txUrl = useMemo(() => {
    const qs = new URLSearchParams();
    if (from) qs.set('from', from);
    if (to) qs.set('to', to);
    if (isAdmin && userId) qs.set('userId', userId);
    const q = qs.toString();
    return `/api/transactions${q ? `?${q}` : ''}`;
  }, [from, to, isAdmin, userId]);

  const { data, mutate, isLoading } = useSWR<Tx[]>(txUrl, fetcher);
  const { data: users } = useSWR<any[]>(isAdmin ? '/api/users' : null, fetcher);

  // Modal state
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tx | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Form state (no accountId)
  const [form, setForm] = useState({
    date: '',
    amount: 0,
    description: '',
    notes: '',
  });

  // Preload form on edit
  useEffect(() => {
    if (editing) {
      setForm({
        date: editing.date?.slice(0, 10) || '',
        amount: editing.amount,
        description: editing.description || '',
        notes: editing.notes || '',
      });
    }
  }, [editing]);

  const openAdd = () => {
    setEditing(null);
    setForm({ date: '', amount: 0, description: '', notes: '' });
    setError('');
    setOpen(true);
  };

  const save = async () => {
    setError('');
    setSaving(true);
    try {
      const method = editing ? 'PUT' : 'POST';
      const url = editing ? `/api/transactions/${editing._id}` : '/api/transactions';
      const payload = {
        date: form.date,
        amount: Number(form.amount),
        description: form.description,
        notes: form.notes,
      };
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `Request failed (${res.status})`);
      }
      await mutate();
      setOpen(false);
    } catch (e: any) {
      setError(e?.message || 'Failed to save');
      console.error('Save transaction failed', e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (tx: Tx) => {
    if (!confirm('Delete this transaction?')) return;
    const res = await fetch(`/api/transactions/${tx._id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  };

  const setStatus = async (tx: Tx, status: 'approved' | 'rejected') => {
    const res = await fetch(`/api/transactions/${tx._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) mutate();
  };

  return (
    <div className="space-y-4">
      {/* Header + Filters */}
      <div className="flex items-end gap-3 flex-wrap">
        <h1 className="text-2xl font-bold">Transactions</h1>
        <div className="ml-auto flex items-end gap-3 flex-wrap">
          <div>
            <label className="block text-xs mb-1 text-gray-600">From</label>
            <input
              className="input"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs mb-1 text-gray-600">To</label>
            <input
              className="input"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>
          {isAdmin && (
            <div>
              <label className="block text-xs mb-1 text-gray-600">User</label>
              <select
                className="input"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              >
                <option value="">All users</option>
                {(users || []).map((u: any) => (
                  <option key={u._id} value={u._id}>
                    {u.name || u.email}
                  </option>
                ))}
              </select>
            </div>
          )}
          <button type="button" className="btn" onClick={() => mutate()}>
            <Filter size={16} /> Apply
          </button>
          <button type="button" className="btn" onClick={openAdd}>
            Add
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Description</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Owner</th>
              <th className="px-3 py-2 w-48">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading || !data || data.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-gray-500">
                  No transactions.
                </td>
              </tr>
            ) : (
              data.map((t) => {
                const isPending = t.status === 'pending';
                return (
                  <tr key={t._id} className="border-t">
                    <td className="px-3 py-2">
                      {t.date ? new Date(t.date).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-3 py-2">
                      ${Number(t.amount || 0).toFixed(2)}
                    </td>
                    <td className="px-3 py-2">{t.description || '—'}</td>
                    <td className="px-3 py-2">{t.status}</td>
                    <td className="px-3 py-2">
                      {t.ownerEmail || t.userId?.email || '—'}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2 flex-wrap">
                        {/* Edit */}
                        <button
                          type="button"
                          className="btn"
                          onClick={() => {
                            setEditing(t);
                            setError('');
                            setOpen(true);
                          }}
                          disabled={!isPending && !isAdmin}
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        {/* Delete */}
                        <button
                          type="button"
                          className="btn"
                          onClick={() => remove(t)}
                          disabled={!isPending && !isAdmin}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                        {/* Admin approve/reject when pending */}
                        {isAdmin && isPending && (
                          <>
                            <button
                              type="button"
                              className="btn"
                              onClick={() => setStatus(t, 'approved')}
                              title="Approve"
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              type="button"
                              className="btn"
                              onClick={() => setStatus(t, 'rejected')}
                              title="Reject"
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? 'Edit Transaction' : 'Add Transaction'}
      >
        <div className="space-y-3">
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <input
            className="input"
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
          />
          <input
            className="input"
            type="number"
            step="0.01"
            placeholder="Amount (USD)"
            value={form.amount}
            onChange={(e) =>
              setForm({ ...form, amount: Number(e.target.value || 0) })
            }
          />
          <input
            className="input"
            placeholder="Description"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
          />
          <textarea
            className="input"
            placeholder="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              className="btn"
              onClick={save}
              disabled={!form.date || !form.amount || saving}
            >
              {saving
                ? editing
                  ? 'Saving...'
                  : 'Creating...'
                : editing
                ? 'Save changes'
                : 'Create'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
