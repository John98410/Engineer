import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { dbConnect } from '@/lib/db';
import Transaction from '@/models/Transaction';
import { notifyNewTransaction } from '@/lib/slack';

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await dbConnect();
  const isAdmin = (session.user as any).role === 'admin';
  const query: any = isAdmin ? {} : { userId: (session.user as any).id };
  const rows = await Transaction.find(query).populate('userId').lean();
  const withOwner = rows.map((r: any) => ({
    ...r,
    ownerEmail: r.userId?.email || null,
    ownerName: r.userId?.name || null,
  }));
  return NextResponse.json(withOwner);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  await dbConnect();
  const body = await req.json();
  if (!body.date || typeof body.amount !== 'number') {
    return NextResponse.json({ error: 'date and amount are required' }, { status: 400 });
  }
    const t = await Transaction.create({ userId: (session.user as any).id, date: new Date(body.date),
    amount: body.amount, description: body.description || '', notes: body.notes || '', status: 'pending',
  });
  // Best-effort Slack notify
  try {
    await notifyNewTransaction({
      creatorEmail: String(session.user?.email || ''),
      amount: Number(body.amount),
      date: new Date(body.date).toISOString().slice(0,10),
      description: body.description || '',
    });
  } catch {}
  return NextResponse.json(t, { status: 201 });
}
