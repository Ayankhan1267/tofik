import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const coupons = await db.collection('coupons').find({}).sort({ createdAt: -1 }).toArray()
    return NextResponse.json(coupons.map((c: any) => ({
      _id: c._id?.toString(),
      name: c.name || '',
      code: c.code || '',
      discountType: c.discountType || 'percentage',
      discount: c.discount ?? 0,
      minimumAmount: c.minimumAmount ?? 0,
      maximumDiscount: c.maximumDiscount ?? null,
      usageLimit: c.usageLimit ?? null,
      usedCount: c.usedCount || 0,
      isActive: c.isActive !== false,
      isVisible: c.isVisible !== false,
      expiryDate: c.expiryDate || c.expiresAt || null,
      startDate: c.startDate || null,
      description: c.description || '',
      createdAt: c.createdAt,
    })))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()
    const result = await db.collection('coupons').insertOne({ ...body, usedCount: 0, createdAt: new Date(), updatedAt: new Date() })
    return NextResponse.json({ success: true, _id: result.insertedId })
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
    await db.collection('coupons').updateOne({ _id: new ObjectId(_id) }, { $set: { ...updates, updatedAt: new Date() } })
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
    await db.collection('coupons').deleteOne({ _id: new ObjectId(id) })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
