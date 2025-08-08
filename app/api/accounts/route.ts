import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { dbConnect } from '@/lib/db';
import Account from '@/models/Account';
import UserExtra from '@/models/UserExtra';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await dbConnect();
  const isAdmin = (session.user as any).role === 'admin';
  const query: any = isAdmin ? {} : { createdBy: (session.user as any).id };
  const rows = await Account.find(query).populate('createdBy').lean();
  const withOwner = rows.map((r: any) => ({ 
    ...r, 
    ownerEmail: r.createdBy?.email || null, 
    ownerName: r.createdBy?.name || null 
  }));
  return NextResponse.json(withOwner);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const body = await req.json();
  await dbConnect();
  const acc = await Account.create({ 
    name: body.name, email: body.email, phone: body.phone || '', address: body.address || '', 
    createdBy: (session.user as any).id 
  });
  return NextResponse.json(acc, { status: 201 });
}
