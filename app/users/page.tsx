'use client';
import useSWR from 'swr';
const fetcher = (u: string) => fetch(u).then(r => r.json());
type U = { _id: string; name?: string; email: string; role: string };

export default function UsersPage() {
  const { data, mutate, isLoading } = useSWR<U[]>('/api/users', fetcher);
  const remove = async (id: string) => {
    if (!confirm('Delete this user?')) return;
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Users</h1>
      <div className="card p-0 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2 w-32">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading || !data || data.length === 0 ? (
              <tr><td colSpan={4} className="px-3 py-6 text-center text-gray-500">No users.</td></tr>
            ) : data.map(u => (
              <tr key={u._id} className="border-t">
                <td className="px-3 py-2">{u.name || '—'}</td>
                <td className="px-3 py-2">{u.email}</td>
                <td className="px-3 py-2">{u.role}</td>
                <td className="px-3 py-2"><button className="btn" onClick={() => remove(u._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
