import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

function genCode(name: string) {
  const base = name.trim().split(' ')[0].toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6)
  const num  = Math.floor(10 + Math.random() * 90)
  return base + num
}

// ── POST: register ─────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone, instagram, youtube, other_platform, niche, followers_count, message } = body

    if (!name || !email || !phone) {
      return NextResponse.json({ error: 'Name, email and phone required' }, { status: 400 })
    }

    const { data: existing } = await supabase
      .from('influencers').select('id, status').eq('email', email).single()
    if (existing) {
      return NextResponse.json({ error: 'Is email se already apply ho chuka hai. Status: ' + existing.status }, { status: 409 })
    }

    const referral_code = genCode(name)

    const { error } = await supabase.from('influencers').insert({
      name, email, phone, instagram, youtube, other_platform,
      niche, followers_count, message,
      referral_code, status: 'pending',
      commission_pct: 10,
      total_clicks: 0, total_orders: 0, total_earnings: 0, pending_payout: 0, total_paid: 0,
    })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true, referral_code })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// ── GET: list all ──────────────────────────────────────────
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('influencers').select('*').order('created_at', { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data || [])
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// ── PATCH: update status / commission / login_code ─────────
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json()
    const { id, status, notes, commission_pct, login_code, referral_code } = body

    const updates: any = { reviewed_at: new Date().toISOString() }
    if (status        !== undefined) updates.status        = status
    if (notes         !== undefined) updates.notes         = notes
    if (commission_pct !== undefined) updates.commission_pct = commission_pct
    if (login_code    !== undefined) updates.login_code    = login_code
    if (referral_code !== undefined) updates.referral_code = referral_code

    const { error } = await supabase.from('influencers').update(updates).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
