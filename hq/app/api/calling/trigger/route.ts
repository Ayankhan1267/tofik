import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const BOLNA_AGENTS: Record<string, string | undefined> = {
  order_confirmation:       process.env.BOLNA_AGENT_ORDER_CONFIRMATION,
  appointment_reminder:     process.env.BOLNA_AGENT_APPOINTMENT_REMINDER,
  appointment_confirmation: process.env.BOLNA_AGENT_APPOINTMENT_CONFIRMATION,
  specialist_alert:         process.env.BOLNA_AGENT_SPECIALIST_ALERT,
}

function buildPrompt(callType: string, p: Record<string, string>): { systemPrompt: string; welcomeMessage: string } {
  const name     = p.toName
  const fname    = name.split(' ')[0]
  const base     = `You are Riya, a warm and professional AI calling agent for Rabt Naturals — India ka best personalized skincare brand. Speak naturally in Hinglish (Hindi + English mix). Keep each response to 1-2 short sentences only. Be warm, direct, and helpful.`

  switch (callType) {
    case 'order_confirmation':
      return {
        welcomeMessage: `Namaste ${fname} ji! Main Riya bol rahi hoon Rabt Naturals se. Kya aap abhi baat kar sakte hain?`,
        systemPrompt: `${base}
You are calling ${name} to confirm their order.
Order ID: ${p.orderId || 'recent order'}
Product: ${p.productName || 'Rabt Naturals product'}

Steps:
1. Greet warmly, confirm you're calling about their order
2. Confirm order received and ask to verify delivery address
3. Tell them delivery will be in 3-5 business days
4. Ask if they have any questions
5. End: "Rabt Naturals choose karne ka shukriya ${fname} ji!"`,
      }

    case 'appointment_reminder':
      return {
        welcomeMessage: `Namaste ${fname} ji! Main Riya bol rahi hoon Rabt Naturals se. Kya aap abhi baat kar sakte hain?`,
        systemPrompt: `${base}
You are reminding ${name} about their upcoming consultation appointment.
Appointment: ${p.appointmentDate || 'kal'} at ${p.appointmentTime || 'scheduled time'}
Specialist: ${p.specialistName || 'Rabt specialist'}

Steps:
1. Remind about appointment date and time
2. Ask: "Kya aap confirm karte hain ki aap available rahenge?"
3. If yes: say great, WhatsApp reminder bhi aayega
4. If no: take preferred time, say team will reschedule`,
      }

    case 'appointment_confirmation':
      return {
        welcomeMessage: `Namaste ${fname} ji! Main Riya bol rahi hoon Rabt Naturals se. Aaj ke appointment ke baare mein call kar rahi hoon.`,
        systemPrompt: `${base}
Final confirmation call for ${name}.
Appointment is TODAY at ${p.appointmentTime || 'scheduled time'} with ${p.specialistName || 'specialist'}.

Steps:
1. Confirm today's appointment time and specialist name
2. Ask: "Kya aap abhi bhi available hain?"
3. If yes: confirm, specialist will connect at that time
4. If no: take new preferred time`,
      }

    case 'specialist_alert':
      return {
        welcomeMessage: `Namaste Dr. ${name.split(' ').pop()}! Main Riya bol rahi hoon Rabt Naturals HQ se. Ek important update hai.`,
        systemPrompt: `${base}
You are alerting Dr./Specialist ${name} about a new consultation request.
Customer: ${p.customerName || 'ek naya customer'}
Consultation ID: ${p.consultationId || 'N/A'}

Steps:
1. Inform about new consultation request from ${p.customerName || 'a customer'}
2. Ask: "Kya aap is consultation ko accept kar sakte hain?"
3. If yes: say details HQ panel pe available hain
4. If no: ask when they'll be available`,
      }

    default:
      return {
        welcomeMessage: `Namaste ${fname} ji! Main Riya bol rahi hoon Rabt Naturals se.`,
        systemPrompt: base,
      }
  }
}

async function updateAgent(agentId: string, welcomeMessage: string, systemPrompt: string, bolnaKey: string) {
  await fetch(`https://api.bolna.ai/v2/agent/${agentId}`, {
    method: 'PUT',
    headers: { 'Authorization': `Bearer ${bolnaKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      agent_config: {
        agent_name: 'Riya - Rabt Naturals',
        agent_type: 'other',
        agent_welcome_message: welcomeMessage,
        webhook_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/calling/webhook`,
        tasks: [{
          task_type: 'conversation',
          toolchain: { execution: 'parallel', pipelines: [['transcriber', 'llm', 'synthesizer']] },
          tools_config: {
            input:  { format: 'wav', provider: 'twilio' },
            output: { format: 'wav', provider: 'twilio' },
            transcriber: { encoding: 'linear16', language: 'en', provider: 'deepgram', stream: true },
            llm_agent: {
              agent_type: 'simple_llm_agent',
              agent_flow_type: 'streaming',
              llm_config: { provider: 'openai', model: 'gpt-4o-mini', max_tokens: 80, temperature: 0.3 },
            },
            synthesizer: {
              audio_format: 'wav', provider: 'polly', stream: true,
              provider_config: { voice: 'Aditi', language: 'hi-IN', engine: 'standard', speaking_rate: '110%' },
              buffer_size: 40.0,
            },
          },
          task_config: { hangup_after_silence: 15.0 },
        }],
      },
      agent_prompts: { task_1: { system_prompt: systemPrompt } },
    }),
  })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      callType, toName, toPhone, toRole,
      consultationId, orderId, appointmentDate, appointmentTime,
      specialistName, productName, customerName,
    } = body

    if (!toPhone || !toName || !callType) {
      return NextResponse.json({ error: 'toPhone, toName, callType required' }, { status: 400 })
    }

    const bolnaKey = process.env.BOLNA_API_KEY
    const agentId  = BOLNA_AGENTS[callType]

    if (!bolnaKey || !agentId) {
      return NextResponse.json({ error: 'Bolna API key or agent not configured' }, { status: 500 })
    }

    // Format phone to E.164
    const digits = toPhone.replace(/[^0-9]/g, '')
    const e164 = digits.startsWith('91') ? `+${digits}` : `+91${digits.slice(-10)}`

    // Build dynamic prompts with actual names/values
    const { systemPrompt, welcomeMessage } = buildPrompt(callType, {
      toName, customerName: customerName || toName,
      orderId: orderId || '', productName: productName || '',
      appointmentDate: appointmentDate || '', appointmentTime: appointmentTime || '',
      specialistName: specialistName || '', consultationId: consultationId || '',
    })

    // Update agent with actual values (no template variables)
    await updateAgent(agentId, welcomeMessage, systemPrompt, bolnaKey)

    // Log call
    const { data: logRow } = await supabase
      .from('rabt_call_logs')
      .insert({
        call_type: callType,
        to_name: toName,
        to_phone: e164,
        to_role: toRole || 'customer',
        status: 'queued',
        context: { consultationId, orderId, appointmentDate, appointmentTime, specialistName, productName, customerName },
      })
      .select()
      .single()

    // Trigger call
    const bolnaRes = await fetch('https://api.bolna.ai/call', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${bolnaKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ agent_id: agentId, recipient_phone_number: e164 }),
    })

    const bolnaData = await bolnaRes.json() as { execution_id?: string; message?: string }
    const bolnaCallId = bolnaData.execution_id || null

    if (logRow) {
      await supabase.from('rabt_call_logs').update({
        vapi_call_id: bolnaCallId,
        status: bolnaRes.ok ? 'ringing' : 'failed',
      }).eq('id', logRow.id)
    }

    if (!bolnaRes.ok) {
      console.error('Bolna call error:', bolnaData)
      return NextResponse.json({ error: bolnaData.message || 'Bolna call failed' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      callId: logRow?.id,
      bolnaCallId,
      message: `Call started — ${toName} ko Riya call kar rahi hai`,
    })
  } catch (e) {
    console.error('Calling trigger error:', e)
    return NextResponse.json({ error: String(e) }, { status: 500 })
  }
}
