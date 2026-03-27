import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const filter: any = {}
    if (status && status !== 'all') filter.status = status

    const blogs = await db.collection('blogs')
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .project({ content: 0 }) // exclude large content field
      .toArray()

    const total = await db.collection('blogs').countDocuments(filter)

    return NextResponse.json({
      blogs: blogs.map(b => ({ ...b, _id: b._id?.toString() })),
      total,
      totalPages: Math.ceil(total / limit)
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()

    // Auto-generate slug from title
    const slug = body.slug || body.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()

    // Check uniqueness
    const existing = await db.collection('blogs').findOne({ slug })
    if (existing) return NextResponse.json({ error: 'Slug already exists' }, { status: 400 })

    // Calculate read time
    const wordCount = (body.content || '').split(/\s+/).length
    const readTime = Math.max(1, Math.ceil(wordCount / 200))

    const doc = {
      ...body,
      slug,
      readTime,
      views: 0,
      publishedAt: body.status === 'published' ? new Date() : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection('blogs').insertOne(doc)
    return NextResponse.json({ success: true, _id: result.insertedId, slug })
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

    // Set publishedAt if publishing for the first time
    const existing = await db.collection('blogs').findOne({ _id: new ObjectId(_id) })
    if (updates.status === 'published' && existing?.status !== 'published' && !existing?.publishedAt) {
      updates.publishedAt = new Date()
    }

    if (updates.content) {
      const wordCount = updates.content.split(/\s+/).length
      updates.readTime = Math.max(1, Math.ceil(wordCount / 200))
    }

    updates.updatedAt = new Date()
    await db.collection('blogs').updateOne({ _id: new ObjectId(_id) }, { $set: updates })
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

    await db.collection('blogs').deleteOne({ _id: new ObjectId(id) })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
