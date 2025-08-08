import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { dbConnect } from '@/lib/db';
import UserExtra from '@/models/UserExtra';

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  await dbConnect();
  await UserExtra.findByIdAndDelete(params.id);
  return NextResponse.json({ ok: true });
}
