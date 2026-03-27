'use client'

import { useState } from 'react'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'
const HQ = 'https://admin.rabtnaturals.com'

const BUSINESS_TYPES = [
    'Beauty Salon / Parlour',
    'Skin & Hair Clinic',
    'Makeup Studio',
    'Bridal Studio',
    'Wellness & Spa Center',
    'Dermatology Clinic',
    'Other',
]
const VOLUMES = ['1–10 clients/day', '10–25 clients/day', '25–50 clients/day', '50+ clients/day']

const HOW_IT_WORKS = [
    {
        step: '01',
        icon: '🔬',
        title: 'Client Aata Hai Aapke Paas',
        desc: 'Aapka client aapke salon / clinic mein aata hai skin treatment ke liye.',
    },
    {
        step: '02',
        icon: '📱',
        title: 'AI Skin Analysis Karo',
        desc: 'Rabt ka advanced AI tool use karke client ki skin ka detailed analysis karo — 32+ parameters mein.',
    },
    {
        step: '03',
        icon: '🛍️',
        title: 'Personalized Routine Recommend Karo',
        desc: 'AI analysis ke basis pe client ko exact products suggest karo. Order aapke panel se hoga.',
    },
    {
        step: '04',
        icon: '💰',
        title: 'Aap Earn Karo — Client Ko Specialist Milega',
        desc: 'Har sale pe aapko commission milega. Aur client ko FREE mein ek dedicated skin specialist assign hoga.',
    },
]

const PERKS = [
    { emoji: '📱', title: 'AI Skin Analysis Tool', desc: 'Apne salon mein clients ki professional skin analysis karo bilkul free — Rabt ka software aapka hoga.' },
    { emoji: '💰', title: '10–20% Commission', desc: 'Har product sale pe direct commission. Jitni zyada sales, utni zyada earning.' },
    { emoji: '📊', title: 'Dedicated Partner Panel', desc: 'Real-time dashboard jahan aap apni sales, commissions aur client history dekh sako.' },
    { emoji: '👩‍⚕️', title: 'Free Specialist for Your Clients', desc: 'Aapke panel se jo bhi client purchase karega, use FREE mein ek dedicated skin specialist milega.' },
    { emoji: '🎯', title: 'Co-marketing Support', desc: 'Aapka salon Rabt ki website aur social media pe feature hoga. Naya client traffic aayega.' },
    { emoji: '🤝', title: 'Dedicated Partner Manager', desc: 'Ek dedicated Rabt manager sirf aapke liye — onboarding se lekar monthly payout tak.' },
]

const inp = {
    width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
    border: '1.5px solid #e5e7eb', background: '#fff', outline: 'none',
    boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit',
}

export default function PartnerPage() {
    const [step, setStep]       = useState(1)
    const [loading, setLoading] = useState(false)
    const [error, setError]     = useState('')

    const [form, setForm] = useState({
        name: '', email: '', phone: '', business_name: '',
        city: '', business_type: '', monthly_volume: '', message: '',
    })

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const validate = () => {
        if (!form.name.trim())          return 'Full name required'
        if (!form.email.trim())         return 'Email required'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Invalid email'
        if (!form.phone.trim())         return 'Phone number required'
        if (!/^\+?[0-9]{10,13}$/.test(form.phone.replace(/[\s-]/g, ''))) return 'Invalid phone number'
        if (!form.business_name.trim()) return 'Business name required'
        if (!form.business_type)        return 'Please select business type'
        return null
    }

    const submit = async () => {
        const err = validate()
        if (err) { setError(err); return }
        setError('')
        setLoading(true)
        try {
            const res = await fetch(`${HQ}/api/partner-apply`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            })
            const data = await res.json()
            if (!res.ok) { setError(data.error || 'Submission failed'); setLoading(false); return }
            setStep(2)
        } catch { setError('Network error. Please try again.') }
        setLoading(false)
    }

    // ── Success Screen ────────────────────────────────────────────────────────
    if (step === 2) return (
        <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <div style={{ maxWidth: 460, width: '100%', textAlign: 'center' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: `linear-gradient(135deg,${P},${PD})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, margin: '0 auto 20px' }}>🤝</div>
                <h2 style={{ fontSize: 26, fontWeight: 900, color: '#111827', marginBottom: 8 }}>Application Received!</h2>
                <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 24 }}>
                    Shukriya <strong>{form.name}</strong>! Hamara partner team aapki application review karega aur <strong>2–3 working days</strong> mein WhatsApp / email pe contact karega.
                </p>
                <div style={{ background: PL, borderRadius: 16, padding: 20, border: `1.5px solid ${P}44`, textAlign: 'left', marginBottom: 28 }}>
                    <div style={{ fontWeight: 800, color: PD, marginBottom: 12, fontSize: 13 }}>AAGE KYA HOGA?</div>
                    {[
                        ['📞', 'Partner manager aapko call / WhatsApp karega'],
                        ['🎓', 'Platform ka quick onboarding demo hoga'],
                        ['📱', 'Aapka AI Skin Analysis tool activate hoga'],
                        ['📊', 'Partner panel ka access milega — sales track karo'],
                        ['💰', 'Pehli sale ke baad commission aapke account mein'],
                    ].map(([ic, s], i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: '#374151', marginBottom: 8, alignItems: 'flex-start' }}>
                            <span>{ic}</span>
                            <span>{s}</span>
                        </div>
                    ))}
                </div>
                <a href="/" style={{ display: 'inline-block', background: `linear-gradient(135deg,${P},${PD})`, color: '#fff', textDecoration: 'none', borderRadius: 12, padding: '13px 36px', fontWeight: 800, fontSize: 14 }}>
                    Back to Home
                </a>
            </div>
        </div>
    )

    // ── Main Page ─────────────────────────────────────────────────────────────
    return (
        <div style={{ background: '#f8fafb', minHeight: '100vh', paddingBottom: 72 }}>

            {/* ── Hero ── */}
            <div style={{ background: 'linear-gradient(135deg, #071e1e 0%, #0d3535 60%, #0b2f2f 100%)', padding: '52px 20px 64px', textAlign: 'center', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                {/* subtle bg pattern */}
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(1,151,166,0.12) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(1,151,166,0.08) 0%, transparent 50%)', pointerEvents: 'none' }} />

                <div style={{ position: 'relative' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(1,151,166,0.2)', border: '1px solid rgba(1,151,166,0.4)', borderRadius: 20, padding: '6px 16px', fontSize: 12, fontWeight: 700, marginBottom: 18, color: '#7de8f0', letterSpacing: '0.04em' }}>
                        🤝 Rabt Partner Program
                    </div>
                    <h1 style={{ fontSize: 'clamp(24px,5vw,38px)', fontWeight: 900, margin: '0 0 14px', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                        Apne Salon Ko Banao<br />
                        <span style={{ color: '#5ee8f4' }}>Skin Transformation Hub</span>
                    </h1>
                    <p style={{ margin: '0 auto 28px', fontSize: 15, color: 'rgba(255,255,255,.75)', lineHeight: 1.7, maxWidth: 560 }}>
                        Koi inventory nahi. Koi stock nahi. Bas Rabt ka AI tool use karo, clients ki skin analyze karo, products recommend karo — aur <strong style={{ color: '#fff' }}>har sale pe earn karo.</strong> Aapke client ko milega FREE skin specialist.
                    </p>

                    {/* Stats strip */}
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {[
                            ['📱', 'AI Tool', 'Free Access'],
                            ['💰', '10–20%', 'Commission'],
                            ['👩‍⚕️', 'FREE', 'Specialist'],
                            ['📊', 'Live', 'Dashboard'],
                            ['🚫', 'Zero', 'Inventory'],
                        ].map(([e, v, l]) => (
                            <div key={l} style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.12)', borderRadius: 14, padding: '12px 18px', textAlign: 'center', minWidth: 80 }}>
                                <div style={{ fontSize: 18, marginBottom: 4 }}>{e}</div>
                                <div style={{ fontWeight: 900, fontSize: 16, lineHeight: 1 }}>{v}</div>
                                <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.5)', marginTop: 3 }}>{l}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: 960, margin: '-28px auto 0', padding: '0 16px' }}>

                {/* ── How It Works ── */}
                <div style={{ background: '#fff', borderRadius: 20, border: '1.5px solid #e5e7eb', padding: '28px 24px', marginBottom: 20, boxShadow: '0 4px 24px rgba(0,0,0,.05)' }}>
                    <div style={{ textAlign: 'center', marginBottom: 24 }}>
                        <div style={{ fontWeight: 900, fontSize: 20, color: '#111827', marginBottom: 4 }}>Kaise Kaam Karta Hai?</div>
                        <div style={{ fontSize: 13, color: '#9ca3af' }}>4 simple steps mein start karo earning</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
                        {HOW_IT_WORKS.map((h, i) => (
                            <div key={i} style={{ position: 'relative', textAlign: 'center', padding: '20px 16px', borderRadius: 14, background: '#f8fafb', border: '1.5px solid #f0f0f0' }}>
                                <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: `linear-gradient(135deg,${P},${PD})`, color: '#fff', fontSize: 10, fontWeight: 900, borderRadius: 20, padding: '3px 10px', letterSpacing: '0.06em' }}>
                                    STEP {h.step}
                                </div>
                                <div style={{ fontSize: 32, margin: '10px 0 10px' }}>{h.icon}</div>
                                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#111827', marginBottom: 6 }}>{h.title}</div>
                                <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>{h.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Free Specialist Highlight ── */}
                <div style={{ background: `linear-gradient(135deg,${P}18,${PD}10)`, borderRadius: 18, border: `1.5px solid ${P}44`, padding: '20px 24px', marginBottom: 20, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 44, flexShrink: 0 }}>👩‍⚕️</div>
                    <div style={{ flex: 1, minWidth: 220 }}>
                        <div style={{ fontWeight: 900, fontSize: 17, color: '#0b2f2f', marginBottom: 6 }}>Aapke Clients Ko FREE Skin Specialist</div>
                        <div style={{ fontSize: 13.5, color: '#374151', lineHeight: 1.7 }}>
                            Aapke panel se jo bhi client koi bhi product khareedega, use <strong>bilkul free mein ek dedicated Rabt skin specialist</strong> assign hoga. Vo specialist unhe ongoing skin care guidance dega. Yeh aapki extra value proposition hai — jo koi aur nahi deta.
                        </div>
                    </div>
                    <div style={{ background: '#fff', borderRadius: 12, padding: '12px 20px', textAlign: 'center', border: `1.5px solid ${P}33`, flexShrink: 0 }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 4 }}>Client Value</div>
                        <div style={{ fontWeight: 900, fontSize: 22, color: P }}>₹500+</div>
                        <div style={{ fontSize: 11, color: '#6b7280' }}>free consultation</div>
                    </div>
                </div>

                {/* ── Perks Grid ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: 12, marginBottom: 24 }}>
                    {PERKS.map(b => (
                        <div key={b.title} style={{ background: '#fff', borderRadius: 14, padding: '16px 18px', border: '1.5px solid #e5e7eb', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: PL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{b.emoji}</div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#111827', marginBottom: 3 }}>{b.title}</div>
                                <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>{b.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ── Who Can Join ── */}
                <div style={{ background: '#fff', borderRadius: 18, border: '1.5px solid #e5e7eb', padding: '22px 24px', marginBottom: 24 }}>
                    <div style={{ fontWeight: 900, fontSize: 16, color: '#111827', marginBottom: 16 }}>Kaun Join Kar Sakta Hai?</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {['💇 Beauty Salon', '💅 Nail & Parlour Studio', '💆 Spa & Wellness Center', '🩺 Skin Clinic', '👰 Bridal Studio', '💄 Makeup Artist', '🌿 Ayurvedic Center', '🏥 Dermatology Clinic'].map(t => (
                            <div key={t} style={{ padding: '8px 16px', borderRadius: 20, background: PL, color: PD, fontWeight: 700, fontSize: 13, border: `1.5px solid ${P}33` }}>{t}</div>
                        ))}
                    </div>
                    <div style={{ marginTop: 14, padding: '12px 16px', background: '#fffbeb', borderRadius: 10, border: '1.5px solid #fde68a', fontSize: 13, color: '#92400e', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <span>⚡</span>
                        <span><strong>Zero investment.</strong> Aapko koi product stock nahi karna, koi advance nahi dena. Bas apne salon mein Rabt ka AI tool use karo aur commission earn karo.</span>
                    </div>
                </div>

                {/* ── Application Form ── */}
                <div style={{ background: '#fff', borderRadius: 20, border: '1.5px solid #e5e7eb', padding: '28px 24px', boxShadow: '0 4px 32px rgba(0,0,0,.07)' }}>
                    <div style={{ fontWeight: 900, fontSize: 22, color: '#111827', marginBottom: 4 }}>Partner Bano — Aaj Hi Apply Karo</div>
                    <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 28 }}>2 minute mein form bharo — hamari team 2–3 din mein aapko personally contact karegi</div>

                    <SectionLabel>👤 Aapki Details</SectionLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: 20 }}>
                        <Field label="Full Name *"  value={form.name}  onChange={v => set('name', v)}  placeholder="Aapka naam" />
                        <Field label="Email *"      value={form.email} onChange={v => set('email', v)} placeholder="your@email.com" type="email" />
                        <Field label="Phone *"      value={form.phone} onChange={v => set('phone', v)} placeholder="+91 98765 43210" type="tel" />
                        <Field label="City / Area"  value={form.city}  onChange={v => set('city', v)}  placeholder="Delhi, Mumbai, Jaipur…" />
                    </div>

                    <SectionLabel>🏢 Business Ki Details</SectionLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: 20 }}>
                        <Field label="Business / Salon Name *" value={form.business_name} onChange={v => set('business_name', v)} placeholder="e.g. Priya Beauty Parlour" />
                        <div>
                            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Business Type *</label>
                            <select value={form.business_type} onChange={e => set('business_type', e.target.value)} style={inp}>
                                <option value="">Select…</option>
                                {BUSINESS_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Daily Client Volume</label>
                            <select value={form.monthly_volume} onChange={e => set('monthly_volume', e.target.value)} style={inp}>
                                <option value="">Select…</option>
                                {VOLUMES.map(v => <option key={v} value={v}>{v}</option>)}
                            </select>
                        </div>
                    </div>

                    <SectionLabel>💬 Kuch Batana Chahte Ho? (Optional)</SectionLabel>
                    <textarea value={form.message} onChange={e => set('message', e.target.value)}
                        placeholder="Apne salon ke baare mein, ya koi sawaal — yahan likhein…"
                        rows={3} style={{ ...inp, resize: 'vertical', marginBottom: 8 }} />

                    {error && (
                        <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginTop: 4, marginBottom: 8 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <button onClick={submit} disabled={loading}
                        style={{ width: '100%', marginTop: 16, padding: '16px', background: loading ? PL : `linear-gradient(135deg,${P},${PD})`, border: 'none', borderRadius: 14, fontWeight: 900, fontSize: 15, color: loading ? PD : '#fff', cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: '0.01em' }}>
                        {loading ? 'Submitting…' : '🤝 Partner Program Mein Apply Karo'}
                    </button>

                    <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
                        {['🔒 100% Safe & Secure', '🚫 Zero Investment', '✅ No Hidden Charges'].map(t => (
                            <span key={t} style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>{t}</span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

function SectionLabel({ children, style = {} }) {
    return <div style={{ fontWeight: 800, fontSize: 12.5, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10, ...style }}>{children}</div>
}
function Field({ label, value, onChange, placeholder, type = 'text' }) {
    return (
        <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</label>
            <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{
                width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
                border: '1.5px solid #e5e7eb', background: '#fff', outline: 'none',
                boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit',
            }} />
        </div>
    )
}
