'use client';
import useSWR from 'swr';
import { useState } from 'react';
import Modal from '@/components/Modal';

const fetcher = (url: string) => fetch(url).then(r => r.json());
type Acc = { _id: string; name: string; email: string; phone?: string; address?: string };

export default function AccountsPage() {
  const { data, mutate, isLoading } = useSWR<Acc[]>('/api/accounts', fetcher);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Acc | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });

  const openAdd = () => { setEditing(null); setForm({ name: '', email: '', phone: '', address: '' }); setOpen(true); };
  const openEdit = (acc: Acc) => { setEditing(acc); setForm({ name: acc.name, email: acc.email, phone: acc.phone || '', address: acc.address || '' }); setOpen(true); };

  const save = async () => {
    const method = editing ? 'PUT' : 'POST';
    const url = editing ? `/api/accounts/${editing._id}` : '/api/accounts';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (res.ok) { await mutate(); setOpen(false); }
  };
  const remove = async (acc: Acc) => {
    if (!confirm('Delete this account?')) return;
    const res = await fetch(`/api/accounts/${acc._id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <h1 className="text-2xl font-bold">Accounts</h1>
        <button className="btn ml-auto" onClick={openAdd}>Add</button>
      </div>
      <div className="card p-0 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Phone</th>
              <th className="px-3 py-2">Address</th>
              <th className="px-3 py-2">Owner</th>
              <th className="px-3 py-2 w-40">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading || !data || data.length === 0 ? (
              <tr><td colSpan={5} className="px-3 py-6 text-center text-gray-500">No accounts yet.</td></tr>
            ) : data.map((a) => (
              <tr key={a._id} className="border-t">
                <td className="px-3 py-2">{a.name}</td>
                <td className="px-3 py-2">{a.email}</td>
                <td className="px-3 py-2">{a.phone}</td>
                <td className="px-3 py-2">{a.address}</td>
                <td className="px-3 py-2">{(a as any).ownerEmail || "—"}</td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    <button className="btn" onClick={() => openEdit(a)}>Edit</button>
                    <button className="btn" onClick={() => remove(a)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Account' : 'Add Account'}>
        <div className="space-y-3">
          <input className="input" placeholder="Name" value={form.name} onChange={e=>setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Email" value={form.email} onChange={e=>setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Phone" value={form.phone} onChange={e=>setForm({ ...form, phone: e.target.value })} />
          <input className="input" placeholder="Address" value={form.address} onChange={e=>setForm({ ...form, address: e.target.value })} />
          <div className="flex gap-2 justify-end"><button className="btn" onClick={save}>{editing ? 'Save changes' : 'Create'}</button></div>
        </div>
      </Modal>
    </div>
  );
}
