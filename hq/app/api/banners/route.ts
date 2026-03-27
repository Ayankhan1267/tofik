import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const { searchParams } = new URL(req.url)
    const activeOnly = searchParams.get('active') === 'true'

    const filter: any = {}
    if (activeOnly) filter.isActive = true

    const banners = await db.collection('banners')
      .find(filter)
      .sort({ displayOrder: 1, createdAt: -1 })
      .toArray()

    return NextResponse.json({
      banners: banners.map(b => ({ ...b, _id: b._id?.toString() }))
    })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const body = await req.json()

    const banner = {
      title: body.title || '',
      description: body.description || '',
      desktopImage: body.desktopImage || { url: '', altText: '' },
      mobileImage: body.mobileImage || { url: '', altText: '' },
      image: body.image || { url: body.desktopImage?.url || '', altText: '' },
      link: body.link || {},
      isActive: body.isActive ?? false,
      displayOrder: body.displayOrder ?? 0,
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      createdBy: new ObjectId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await db.collection('banners').insertOne(banner)

    return NextResponse.json({
      success: true,
      banner: { ...banner, _id: result.insertedId.toString() }
    }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
