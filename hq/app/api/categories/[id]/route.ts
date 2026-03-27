import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = await getMongoDb()
    const body = await req.json()

    const update: any = { ...body, updatedAt: new Date() }
    delete update._id
    if (update.slug) update.slug = update.slug.toLowerCase()

    await db.collection('categories').updateOne(
      { _id: new ObjectId(params.id) },
      { $set: update }
    )

    const updated = await db.collection('categories').findOne({ _id: new ObjectId(params.id) })
    return NextResponse.json({
      success: true,
      category: { ...updated, _id: updated?._id?.toString() }
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const db = await getMongoDb()
    await db.collection('categories').deleteOne({ _id: new ObjectId(params.id) })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
