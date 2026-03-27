import { NextResponse } from 'next/server'
import { getMongoDb, mapConsultation } from '@/lib/mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const consultations = await db.collection('consultations').find({}).sort({ createdAt: -1 }).limit(500).toArray()
    return NextResponse.json(consultations.map(mapConsultation))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
