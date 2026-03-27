import { NextResponse } from 'next/server'
import { getMongoDb } from '@/lib/mongodb'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const unbooked = searchParams.get('unbooked') === 'true'
    const db = await getMongoDb()
    const query: any = {}
    if (unbooked) {
      query.analysisStatus = 'ai_analyzed'
      query.consultation = null
    }
    const profiles = await db.collection('skinprofiles').find(query).sort({ createdAt: -1 }).limit(500).toArray()
    return NextResponse.json(profiles.map((p: any) => ({
      _id: p._id?.toString(),
      user: p.user?.toString() || p.userId?.toString(),
      userId: p.user?.toString() || p.userId?.toString(),
      consultation: p.consultation?.toString() || p.consultationId?.toString(),
      name: p.name || '',
      age: p.age || '',
      skinType: p.skinType || '',
      concerns: p.concerns || p.skinConcerns || [],
      allergies: p.allergies || [],
      currentRoutine: p.currentRoutine || '',
      notes: p.notes || '',
      images: p.images || [],
      aiAnalysis: p.aiAnalysis || null,
      aiExtractedData: p.aiExtractedData || null,
      aiRecommendations: p.aiRecommendations || [],
      specialistNotes: p.specialistNotes || '',
      specialistUpdatedData: p.specialistUpdatedData || null,
      assignedSpecialist: p.assignedSpecialist?.toString() || null,
      specialistId: p.specialistId?.toString() || null,
      source: p.source || 'online',
      // New AI analysis fields
      userQuizData: p.userQuizData || null,
      cameraAnalysis: p.cameraAnalysis || null,
      previousAnalysis: p.previousAnalysis || null,
      analysisStatus: p.analysisStatus || 'pending',
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    })))
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
