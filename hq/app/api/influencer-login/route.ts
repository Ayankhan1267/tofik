import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: NextRequest) {
  try {
    const { email, login_code } = await req.json()
    if (!email || !login_code) {
      return NextResponse.json({ error: 'Email and login code required' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('influencers')
      .select('id,name,email,phone,instagram,youtube,referral_code,commission_pct,status,total_clicks,total_orders,total_earnings,pending_payout,total_paid,niche,followers_count,login_code')
      .eq('email', email.trim().toLowerCase())
      .single()

    if (error || !data) {
      return NextResponse.json({ error: 'Email nahi mila' }, { status: 404 })
    }
    if (data.status !== 'approved') {
      return NextResponse.json({ error: 'Aapka account abhi approved nahi hua. Status: ' + data.status }, { status: 403 })
    }
    if (!data.login_code || data.login_code !== login_code.trim()) {
      return NextResponse.json({ error: 'Login code galat hai' }, { status: 401 })
    }

    const { login_code: _, ...safeData } = data
    return NextResponse.json({ success: true, influencer: safeData })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
