import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const categories = await db.collection('categories')
      .find({})
      .sort({ displayOrder: 1, createdAt: 1 })
      .toArray()

    return NextResponse.json({
      categories: categories.map(c => ({ ...c, _id: c._id?.toString() }))
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()

    // Check slug uniqueness
    const existing = await db.collection('categories').findOne({ slug: body.slug })
    if (existing) {
      return NextResponse.json({ error: 'Category with this slug already exists' }, { status: 409 })
    }

    const category = {
      name: body.name,
      slug: body.slug?.toLowerCase(),
      image: body.image || { url: '', altText: '' },
      displayOrder: body.displayOrder ?? 0,
      isActive: body.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection('categories').insertOne(category)

    return NextResponse.json({
      success: true,
      category: { ...category, _id: result.insertedId.toString() }
    }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
