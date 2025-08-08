import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { dbConnect } from '@/lib/db';
import UserExtra from '@/models/UserExtra';
import { hash } from 'bcryptjs';

async function update(formData: FormData) {
  'use server';
  const session = await (await import('next-auth')).getServerSession((await import('@/lib/authOptions')).authOptions);
  await (await import('@/lib/db')).dbConnect();
  const U = (await import('@/models/UserExtra')).default;
  const user = await U.findOne({ email: session!.user!.email });
  if (!user) return;
  user.name = String(formData.get('name') || user.name || '');
  user.phone = String(formData.get('phone') || '');
  user.image = String(formData.get('image') || '');
  const b = String(formData.get('birthday') || ''); user.birthday = b ? new Date(b) : undefined;
  const newEmail = String(formData.get('email') || ''); if (newEmail) user.email = newEmail.toLowerCase();
  const newPass = String(formData.get('password') || ''); if (newPass) user.hashedPassword = await hash(newPass, 10);
  await user.save();
}

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  await dbConnect();
  const me = await UserExtra.findOne({ email: session!.user!.email }).lean();
  return (
    <form action={update} className="max-w-lg space-y-3">
      <h1 className="text-2xl font-bold">Profile</h1>
      <input name="name" defaultValue={(me as any)?.name || ''} className="input" placeholder="Name" />
      <input name="email" defaultValue={(me as any)?.email || ''} className="input" placeholder="Email" />
      <input name="password" type="password" className="input" placeholder="New password (optional)" />
      <input name="phone" defaultValue={(me as any)?.phone || ''} className="input" placeholder="Phone" />
      <input name="birthday" type="date" defaultValue={(me as any)?.birthday ? new Date((me as any).birthday).toISOString().slice(0,10) : ''} className="input" />
      <input name="image" defaultValue={(me as any)?.image || ''} className="input" placeholder="Profile image URL" />
      <button className="btn">Save</button>
    </form>
  );
}
