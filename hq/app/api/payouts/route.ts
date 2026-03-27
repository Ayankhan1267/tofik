import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const payouts = await db.collection('payouts').find({}).sort({ createdAt: -1 }).limit(200).toArray()
    return NextResponse.json(payouts.map((p: any) => ({
      _id: p._id?.toString(),
      specialistId: p.specialist?.toString() || p.specialistId?.toString(),
      amount: p.amount || 0,
      status: p.status || 'pending',
      period: p.period || '',
      consultationCount: p.consultationCount || 0,
      notes: p.notes || '',
      paidAt: p.paidAt || null,
      createdAt: p.createdAt,
    })))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()
    const result = await db.collection('payouts').insertOne({ ...body, status: 'pending', createdAt: new Date(), updatedAt: new Date() })
    return NextResponse.json({ success: true, _id: result.insertedId })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
