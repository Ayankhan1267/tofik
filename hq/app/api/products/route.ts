import { NextResponse } from 'next/server'
import { getMongoDb, mapProduct } from '@/lib/mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const products = await db.collection('products').find({}).sort({ createdAt: -1 }).toArray()
    return NextResponse.json(products.map(mapProduct))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const db = await getMongoDb()

    // Check slug uniqueness
    if (body.slug) {
      const existing = await db.collection('products').findOne({ slug: body.slug })
      if (existing) return NextResponse.json({ error: 'Slug already exists' }, { status: 400 })
    }

    const doc = {
      ...body,
      status: body.status || 'active',
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const result = await db.collection('products').insertOne(doc)
    return NextResponse.json({ _id: result.insertedId.toString(), ...doc })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
