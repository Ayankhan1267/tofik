import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getAnthropicClient } from '@/lib/anthropic'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Bolna webhook — call status updates
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Bolna sends: { execution_id, status, transcript, duration, recording_url, ... }
    const executionId   = body.execution_id || body.call_id
    const status        = body.status
    const transcript    = body.transcript || body.conversation?.transcript || null
    const durationSecs  = body.duration ? Math.round(Number(body.duration)) : null
    const recordingUrl  = body.recording_url || null

    if (!executionId) return NextResponse.json({ ok: true })

    // Find log row by bolna execution_id (stored in vapi_call_id field)
    const { data: logRow } = await supabase
      .from('rabt_call_logs')
      .select('*')
      .eq('vapi_call_id', executionId)
      .maybeSingle()

    if (!logRow) return NextResponse.json({ ok: true })

    // Map Bolna status → our status
    if (status === 'initiated' || status === 'ringing') {
      await supabase.from('rabt_call_logs').update({ status: 'ringing' }).eq('id', logRow.id)
    } else if (status === 'in-progress') {
      await supabase.from('rabt_call_logs').update({ status: 'in_progress' }).eq('id', logRow.id)
    } else if (status === 'completed' || status === 'call-disconnected') {
      let summary: string | null = null

      if (transcript) {
        try {
          const anthropic = await getAnthropicClient()
          const summaryMsg = await anthropic.messages.create({
            model: 'claude-sonnet-4-6',
            max_tokens: 200,
            messages: [{
              role: 'user',
              content: `Yeh Rabt Naturals AI calling agent ki call ka transcript hai. 2-3 sentences mein summarize karo: kya discuss hua, customer/specialist ka response, aur koi important details. Hinglish mein.\n\nTranscript:\n${String(transcript).slice(0, 2000)}`,
            }],
          })
          summary = summaryMsg.content[0].type === 'text' ? summaryMsg.content[0].text : null
        } catch { /* skip summary */ }
      }

      await supabase.from('rabt_call_logs').update({
        status: 'completed',
        duration_seconds: durationSecs,
        transcript: typeof transcript === 'string' ? transcript : JSON.stringify(transcript),
        summary,
        recording_url: recordingUrl,
        ended_at: new Date().toISOString(),
      }).eq('id', logRow.id)

    } else if (status === 'no-answer' || status === 'busy') {
      await supabase.from('rabt_call_logs').update({ status: 'no_answer', ended_at: new Date().toISOString() }).eq('id', logRow.id)
    } else if (status === 'failed' || status === 'error' || status === 'canceled') {
      await supabase.from('rabt_call_logs').update({ status: 'failed', ended_at: new Date().toISOString() }).eq('id', logRow.id)
    }

    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('Calling webhook error:', e)
    return NextResponse.json({ ok: true })
  }
}
