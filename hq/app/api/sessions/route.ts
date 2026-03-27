import { NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const sessions = await db.collection('sessions').find({}).sort({ createdAt: -1 }).limit(200).toArray()
    return NextResponse.json(sessions.map((s: any) => ({
      _id: s._id?.toString(),
      userId: s.user?.toString() || s.userId?.toString(),
      specialistId: s.specialist?.toString() || s.specialistId?.toString(),
      consultationId: s.consultation?.toString() || s.consultationId?.toString(),
      type: s.type || 'video',
      status: s.status || 'scheduled',
      scheduledAt: s.scheduledAt || s.scheduledDate,
      startedAt: s.startedAt,
      endedAt: s.endedAt,
      duration: s.duration || 0,
      notes: s.notes || '',
      streamCallId: s.streamCallId || '',
      createdAt: s.createdAt,
    })))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
