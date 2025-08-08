import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/authOptions';
import { dbConnect } from '@/lib/db';
import Transaction from '@/models/Transaction';

export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  await dbConnect();

  const url = new URL(req.url);
  const userId = url.searchParams.get('userId');
  const yearStr = url.searchParams.get('year');
  const year = yearStr ? parseInt(yearStr, 10) : new Date().getFullYear();
  console.log(year);

  const isAdmin = (session.user as any).role === 'admin';
  const match: any = {};

  if (isAdmin) {
    if (userId) match.userId = userId;
  } else {
    match.userId = (session.user as any).id;
  }

  const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
  const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));
  match.date = { $gte: start, $lte: end };

  const pipeline = [
    { $match: match },
    { $group: { _id: { $dateToString: { date: '$date', format: '%Y-%m' } }, total: { $sum: '$amount' } } },
    { $sort: { _id: 1 } },
  ];

  const rows = await Transaction.aggregate(pipeline);
  return NextResponse.json(rows.map((r: any) => ({ period: r._id, total: r.total, year })));
}
