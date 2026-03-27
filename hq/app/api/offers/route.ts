import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const offers = await db.collection('offers').find({}).sort({ createdAt: -1 }).toArray()
    return NextResponse.json(offers.map((o: any) => ({
      _id: o._id?.toString(),
      name: o.name || '',
      type: o.type || '',
      isActive: o.isActive !== false,
      description: o.description || '',
      buyQty: o.buyQty || 0,
      getQty: o.getQty || 0,
      giftName: o.giftName || '',
      giftDescription: o.giftDescription || '',
      giftValue: o.giftValue || 0,
      giftImage: o.giftImage || '',
      discountType: o.discountType || 'percent',
      discountValue: o.discountValue || 0,
      label: o.label || '',
      advanceAmount: o.advanceAmount ?? 59,
      advanceLabel: o.advanceLabel || '',
      minOrderAmount: o.minOrderAmount || 0,
      startDate: o.startDate || null,
      endDate: o.endDate || null,
      createdAt: o.createdAt,
    })))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()
    const result = await db.collection('offers').insertOne({ ...body, createdAt: new Date(), updatedAt: new Date() })
    return NextResponse.json({ success: true, _id: result.insertedId.toString() })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()
    const { _id, ...updates } = body
    if (!_id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    await db.collection('offers').updateOne({ _id: new ObjectId(_id) }, { $set: { ...updates, updatedAt: new Date() } })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })
    await db.collection('offers').deleteOne({ _id: new ObjectId(id) })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
