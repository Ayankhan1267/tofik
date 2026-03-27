import { NextResponse } from 'next/server'
import { getMongoDb, mapUser } from '@/lib/mongodb'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const db = await getMongoDb()
    const users = await db.collection('users').find({}, { projection: { password: 0, __v: 0 } }).sort({ createdAt: -1 }).limit(500).toArray()
    return NextResponse.json(users.map(mapUser))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
