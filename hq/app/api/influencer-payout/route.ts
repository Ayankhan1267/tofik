import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// POST: influencer requests a payout
export async function POST(req: NextRequest) {
  try {
    const { influencer_id, amount, upi_id, bank_account, bank_ifsc, bank_name } = await req.json()
    if (!influencer_id || !amount) return NextResponse.json({ error: 'influencer_id and amount required' }, { status: 400 })
    if (amount < 500) return NextResponse.json({ error: 'Minimum payout ₹500 hai' }, { status: 400 })

    // Check influencer exists and pending_payout is sufficient
    const { data: inf, error: infErr } = await supabase
      .from('influencers')
      .select('id, name, email, pending_payout, status')
      .eq('id', influencer_id)
      .single()

    if (infErr || !inf) return NextResponse.json({ error: 'Influencer not found' }, { status: 404 })
    if (inf.status !== 'approved') return NextResponse.json({ error: 'Account approved nahi hai' }, { status: 403 })
    if ((inf.pending_payout || 0) < amount) return NextResponse.json({ error: 'Insufficient pending payout balance' }, { status: 400 })

    // Check no pending request already exists
    const { data: existing } = await supabase
      .from('influencer_payouts')
      .select('id')
      .eq('influencer_id', influencer_id)
      .eq('status', 'pending')
      .single()

    if (existing) return NextResponse.json({ error: 'Ek payout request already pending hai. Uske process hone ka wait karo.' }, { status: 409 })

    const { data, error } = await supabase
      .from('influencer_payouts')
      .insert({ influencer_id, influencer_name: inf.name, amount, upi_id: upi_id || null, bank_account: bank_account || null, bank_ifsc: bank_ifsc || null, bank_name: bank_name || null })
      .select()
      .single()

    if (error) throw error
    return NextResponse.json({ success: true, payout: data })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// GET: list payout requests — HQ gets all, influencer filters by influencer_id
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url)
    const status         = url.searchParams.get('status')
    const influencer_id  = url.searchParams.get('influencer_id')

    let query = supabase
      .from('influencer_payouts')
      .select('*')
      .order('requested_at', { ascending: false })

    if (status)        query = query.eq('status', status)
    if (influencer_id) query = query.eq('influencer_id', influencer_id)

    const { data, error } = await query
    if (error) throw error
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}

// PATCH: mark as paid / rejected (HQ)
export async function PATCH(req: NextRequest) {
  try {
    const { id, status, notes } = await req.json()
    if (!id || !status) return NextResponse.json({ error: 'id and status required' }, { status: 400 })

    const { data: payout, error: fetchErr } = await supabase
      .from('influencer_payouts')
      .select('influencer_id, amount, status')
      .eq('id', id)
      .single()

    if (fetchErr || !payout) return NextResponse.json({ error: 'Payout not found' }, { status: 404 })
    if (payout.status !== 'pending') return NextResponse.json({ error: 'Already processed' }, { status: 400 })

    // Update payout record
    const { error: updateErr } = await supabase
      .from('influencer_payouts')
      .update({ status, notes: notes || null, processed_at: new Date().toISOString() })
      .eq('id', id)

    if (updateErr) throw updateErr

    // If paid: deduct from pending_payout, add to total_paid
    if (status === 'paid') {
      const { data: inf } = await supabase
        .from('influencers')
        .select('pending_payout, total_paid')
        .eq('id', payout.influencer_id)
        .single()

      if (inf) {
        await supabase
          .from('influencers')
          .update({
            pending_payout: Math.max(0, (inf.pending_payout || 0) - payout.amount),
            total_paid: (inf.total_paid || 0) + payout.amount,
          })
          .eq('id', payout.influencer_id)
      }
    }

    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
