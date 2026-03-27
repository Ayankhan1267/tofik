import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb, mapOrder } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const orders = await db.collection('orders').find({}).sort({ createdAt: -1 }).limit(500).toArray()
    return NextResponse.json(orders.map(mapOrder))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()
    const result = await db.collection('orders').insertOne({ ...body, createdAt: new Date(), updatedAt: new Date() })
    return NextResponse.json({ success: true, _id: result.insertedId })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
