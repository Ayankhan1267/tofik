import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const { searchParams } = new URL(req.url)
    const rating = searchParams.get('rating')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')

    const filter: any = {}
    if (rating && rating !== 'all') filter.rating = parseInt(rating)

    const reviews = await db.collection('reviews')
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray()

    const total = await db.collection('reviews').countDocuments(filter)

    // Enrich with product names
    const productIds = [...new Set(reviews.map(r => r.productId?.toString()).filter(Boolean))]
    const products = productIds.length > 0
      ? await db.collection('products').find({ _id: { $in: productIds.map(id => { try { return new ObjectId(id) } catch { return null } }).filter(Boolean) } }).project({ name: 1, _id: 1 }).toArray()
      : []
    const productMap = Object.fromEntries(products.map(p => [p._id.toString(), p.name]))

    // Enrich with user names
    const userIds = [...new Set(reviews.map(r => r.user?.toString()).filter(Boolean))]
    const users = userIds.length > 0
      ? await db.collection('users').find({ _id: { $in: userIds.map(id => { try { return new ObjectId(id) } catch { return null } }).filter(Boolean) } }).project({ firstName: 1, lastName: 1, _id: 1 }).toArray()
      : []
    const userMap = Object.fromEntries(users.map(u => [u._id.toString(), `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Unknown']))

    const enriched = reviews.map(r => ({
      _id: r._id?.toString(),
      productId: r.productId?.toString(),
      productName: productMap[r.productId?.toString()] || 'Unknown Product',
      userId: r.user?.toString(),
      userName: search
        ? (userMap[r.user?.toString()] || 'Unknown')
        : (userMap[r.user?.toString()] || 'Unknown'),
      rating: r.rating,
      review: r.review || '',
      createdAt: r.createdAt,
    })).filter(r => !search || r.productName.toLowerCase().includes(search.toLowerCase()) || r.review.toLowerCase().includes(search.toLowerCase()))

    return NextResponse.json({ reviews: enriched, total, page, totalPages: Math.ceil(total / limit) })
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

    await db.collection('reviews').deleteOne({ _id: new ObjectId(id) })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
