import { NextRequest, NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'
import { ObjectId } from 'mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const specialists = await db.collection('specialists').find({}, { projection: { password: 0 } }).sort({ createdAt: -1 }).toArray()
    return NextResponse.json(specialists.map((s: any) => ({
      _id: s._id?.toString(),
      name: s.name || `${s.firstName || ''} ${s.lastName || ''}`.trim(),
      email: s.email || '',
      phone: s.phone || s.phoneNumber || '',
      specialization: s.specialization || s.expertise || '',
      isActive: s.isActive !== false,
      userId: s.user?.toString() || null,
      assignedConsultations: s.assignedConsultations || 0,
      rating: s.rating || 0,
      createdAt: s.createdAt,
    })))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const db = await getMongoDb()
    const { id, ...body } = await req.json()
    await db.collection('specialists').updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...body, updatedAt: new Date() } }
    )
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
