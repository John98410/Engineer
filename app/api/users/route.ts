import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { dbConnect } from '@/lib/db';
import UserExtra from '@/models/UserExtra';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || (session.user as any).role !== 'admin') return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  await dbConnect();
  const rows = await UserExtra.find().lean();
  return NextResponse.json(rows);
}
