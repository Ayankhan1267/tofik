'use client'

import { useState } from 'react'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'
const HQ = 'https://admin.rabtnaturals.com'

const QUALIFICATIONS = [
    'MBBS / MD / MS',
    'BDS (Dental)',
    'B.Pharma / D.Pharma',
    'BSc Dermatology / Cosmetology',
    'Cosmetology Diploma',
    'Beautician / Skincare Expert',
    'Ayurvedic Practitioner (BAMS)',
    'Other',
]
const SPECIALIZATIONS = [
    'Acne & Breakouts',
    'Anti-Aging',
    'Sensitive / Reactive Skin',
    'Dark Spots & Pigmentation',
    'Hair & Scalp Care',
    'Dry / Oily Skin',
    'General Skincare',
    'Ayurvedic Skincare',
]
const EXPERIENCE = ['Less than 1 year', '1–3 years', '3–5 years', '5–10 years', '10+ years']
const LANGUAGES  = ['Hindi', 'English', 'Hinglish', 'Other']

const BENEFITS = [
    { emoji: '💰', title: 'Earn per Consultation', desc: 'Get paid for every completed session with clients.' },
    { emoji: '🏠', title: 'Work from Home', desc: 'Flexible schedule — consult online on your time.' },
    { emoji: '📈', title: 'Grow Your Brand', desc: 'Get a verified specialist profile on Rabt Naturals.' },
    { emoji: '🌿', title: 'Natural Products', desc: 'Recommend products you trust — 100% natural formulations.' },
    { emoji: '📱', title: 'Full Tech Support', desc: 'AI skin analysis + video call platform provided.' },
    { emoji: '🤝', title: 'Supportive Team', desc: 'Dedicated specialist manager to onboard and assist you.' },
]

const inp = {
    width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
    border: '1.5px solid #e5e7eb', background: '#fff', outline: 'none',
    boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit',
}

export default function JoinAsSpecialistPage() {
    const [step, setStep] = useState(1) // 1 = form, 2 = success
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [form, setForm] = useState({
        name: '', email: '', phone: '', city: '',
        qualification: '', experience: '', specialization: '',
        languages: [], medical_background: false,
        bio: '', instagram: '', linkedin: '',
    })

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
    const toggleLang = (l) => setForm(f => ({
        ...f, languages: f.languages.includes(l) ? f.languages.filter(x => x !== l) : [...f.languages, l]
    }))

    const validate = () => {
        if (!form.name.trim())         return 'Full name required'
        if (!form.email.trim())        return 'Email required'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Invalid email'
        if (!form.phone.trim())        return 'Phone number required'
        if (!/^\+?[0-9]{10,13}$/.test(form.phone.replace(/[\s-]/g, ''))) return 'Invalid phone number'
        if (!form.qualification)       return 'Please select your qualification'
        if (!form.bio.trim())          return 'Please write a short bio'
        return null
    }

    const submit = async () => {
        const err = validate()
        if (err) { setError(err); return }
        setError('')
        setLoading(true)
        try {
            const res = await fetch(`${HQ}/api/specialist-apply`, {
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

    if (step === 2) return (
        <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <div style={{ maxWidth: 420, width: '100%', textAlign: 'center' }}>
                <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
                <h2 style={{ fontSize: 24, fontWeight: 900, color: '#111827', marginBottom: 10 }}>Application Received!</h2>
                <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 24 }}>
                    Shukriya <strong>{form.name}</strong>! Hamari team aapki application review karegi aur 2-3 working days mein aapko WhatsApp / email pe update degi.
                </p>
                <div style={{ background: PL, borderRadius: 14, padding: 18, border: `1.5px solid ${P}44`, textAlign: 'left', marginBottom: 24 }}>
                    <div style={{ fontWeight: 800, color: PD, marginBottom: 8 }}>Aage kya hoga?</div>
                    {['Hamari team aapki details check karegi', 'Ek quick intro call schedule ho sakti hai', 'Approved hone par aapka profile live ho jayega', 'Pehle client se earning shuru!'].map((s, i) => (
                        <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#374151', marginBottom: 6 }}>
                            <span style={{ color: P, fontWeight: 700 }}>{i + 1}.</span> {s}
                        </div>
                    ))}
                </div>
                <a href="/" style={{ display: 'inline-block', background: `linear-gradient(135deg,${P},${PD})`, color: '#fff', textDecoration: 'none', borderRadius: 12, padding: '13px 32px', fontWeight: 800, fontSize: 14 }}>
                    Back to Home
                </a>
            </div>
        </div>
    )

    return (
        <div style={{ background: '#f8fafb', minHeight: '100vh', paddingBottom: 60 }}>

            {/* Hero */}
            <div style={{ background: `linear-gradient(135deg,${P} 0%,${PD} 100%)`, padding: '44px 20px 56px', textAlign: 'center', color: '#fff' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.18)', borderRadius: 20, padding: '5px 14px', fontSize: 12, fontWeight: 700, marginBottom: 14 }}>
                    👩‍⚕️ Now Hiring — Skin Stylists
                </div>
                <h1 style={{ fontSize: 28, fontWeight: 900, margin: '0 0 10px', lineHeight: 1.2 }}>Join as a Skin Specialist</h1>
                <p style={{ margin: 0, fontSize: 14, color: 'rgba(255,255,255,.8)', lineHeight: 1.6, maxWidth: 500, marginInline: 'auto' }}>
                    Rabt Naturals ke saath consult karo, earn karo aur apni expertise se customers ki skin transform karo.
                </p>

                {/* Stats */}
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
                    {[['🌿', '100%', 'Natural Products'], ['💰', '₹500+', 'Per Consultation'], ['🏠', 'Work', 'From Home'], ['📱', 'AI', 'Skin Analysis']].map(([e, v, l]) => (
                        <div key={l} style={{ background: 'rgba(255,255,255,.15)', borderRadius: 12, padding: '10px 16px', textAlign: 'center' }}>
                            <div style={{ fontSize: 16 }}>{e}</div>
                            <div style={{ fontWeight: 900, fontSize: 15 }}>{v}</div>
                            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.7)' }}>{l}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ maxWidth: 900, margin: '-24px auto 0', padding: '0 16px' }}>

                {/* Benefits grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 12, marginBottom: 28 }}>
                    {BENEFITS.map(b => (
                        <div key={b.title} style={{ background: '#fff', borderRadius: 14, padding: '16px 16px', border: '1.5px solid #e5e7eb', display: 'flex', gap: 12 }}>
                            <span style={{ fontSize: 24, flexShrink: 0 }}>{b.emoji}</span>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#111827', marginBottom: 2 }}>{b.title}</div>
                                <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>{b.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Application Form */}
                <div style={{ background: '#fff', borderRadius: 20, border: '1.5px solid #e5e7eb', padding: '24px 20px', boxShadow: '0 4px 24px rgba(0,0,0,.06)' }}>
                    <div style={{ fontWeight: 900, fontSize: 20, color: '#111827', marginBottom: 4 }}>Apply Now</div>
                    <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 24 }}>2-3 minute mein form bharo — hamari team aapko contact karegi</div>

                    {/* Section: Personal */}
                    <SectionLabel>👤 Personal Information</SectionLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: 4 }}>
                        <Field label="Full Name *"     value={form.name}   onChange={v => set('name', v)}   placeholder="Dr. / Your name" />
                        <Field label="Email *"         value={form.email}  onChange={v => set('email', v)}  placeholder="your@email.com" type="email" />
                        <Field label="Phone Number *"  value={form.phone}  onChange={v => set('phone', v)}  placeholder="+91 98765 43210" type="tel" />
                        <Field label="City"            value={form.city}   onChange={v => set('city', v)}   placeholder="Mumbai, Delhi…" />
                    </div>

                    {/* Section: Qualification */}
                    <SectionLabel style={{ marginTop: 20 }}>🎓 Qualification & Experience</SectionLabel>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: 12 }}>
                        <div>
                            <Label>Qualification *</Label>
                            <select value={form.qualification} onChange={e => set('qualification', e.target.value)} style={{ ...inp }}>
                                <option value="">Select…</option>
                                {QUALIFICATIONS.map(q => <option key={q} value={q}>{q}</option>)}
                            </select>
                        </div>
                        <div>
                            <Label>Years of Experience</Label>
                            <select value={form.experience} onChange={e => set('experience', e.target.value)} style={{ ...inp }}>
                                <option value="">Select…</option>
                                {EXPERIENCE.map(x => <option key={x} value={x}>{x}</option>)}
                            </select>
                        </div>
                        <div>
                            <Label>Specialization</Label>
                            <select value={form.specialization} onChange={e => set('specialization', e.target.value)} style={{ ...inp }}>
                                <option value="">Select…</option>
                                {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Medical background toggle */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: '#f9fafb', borderRadius: 10, border: '1.5px solid #e5e7eb', marginBottom: 4 }}>
                        <div onClick={() => set('medical_background', !form.medical_background)}
                            style={{ width: 44, height: 24, borderRadius: 12, background: form.medical_background ? P : '#d1d5db', cursor: 'pointer', position: 'relative', flexShrink: 0 }}>
                            <div style={{ position: 'absolute', top: 3, left: form.medical_background ? 23 : 3, width: 18, height: 18, borderRadius: 9, background: '#fff', transition: 'left .2s' }} />
                        </div>
                        <div>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Medical / Clinical Background</div>
                            <div style={{ fontSize: 11.5, color: '#9ca3af' }}>MBBS, dermatology, cosmetology ya koi medical degree</div>
                        </div>
                    </div>

                    {/* Languages */}
                    <SectionLabel style={{ marginTop: 20 }}>🗣️ Languages You're Comfortable With</SectionLabel>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                        {LANGUAGES.map(l => (
                            <div key={l} onClick={() => toggleLang(l)}
                                style={{ padding: '8px 16px', borderRadius: 20, border: `1.5px solid ${form.languages.includes(l) ? P : '#e5e7eb'}`, background: form.languages.includes(l) ? PL : '#fff', color: form.languages.includes(l) ? PD : '#374151', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
                                {l}
                            </div>
                        ))}
                    </div>

                    {/* Bio */}
                    <SectionLabel style={{ marginTop: 20 }}>📝 About You</SectionLabel>
                    <div>
                        <Label>Short Bio / Why join Rabt Naturals? *</Label>
                        <textarea value={form.bio} onChange={e => set('bio', e.target.value)}
                            placeholder="Apne baare mein aur skincare ke passion ke baare mein likhein…"
                            rows={4} style={{ ...inp, resize: 'vertical' }} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12 }}>
                        <Field label="Instagram (optional)" value={form.instagram} onChange={v => set('instagram', v)} placeholder="@yourhandle" />
                        <Field label="LinkedIn (optional)"  value={form.linkedin}  onChange={v => set('linkedin', v)}  placeholder="linkedin.com/in/..." />
                    </div>

                    {error && (
                        <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginTop: 16 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <button onClick={submit} disabled={loading}
                        style={{ width: '100%', marginTop: 20, padding: '15px', background: loading ? PL : `linear-gradient(135deg,${P},${PD})`, border: 'none', borderRadius: 14, fontWeight: 900, fontSize: 15, color: loading ? PD : '#fff', cursor: loading ? 'not-allowed' : 'pointer' }}>
                        {loading ? 'Submitting…' : '🚀 Submit Application'}
                    </button>

                    <p style={{ textAlign: 'center', fontSize: 12, color: '#9ca3af', marginTop: 12 }}>
                        Aapki details 100% safe hain. Spam nahi bhejenge.
                    </p>
                </div>
            </div>
        </div>
    )
}

function SectionLabel({ children, style = {} }) {
    return <div style={{ fontWeight: 800, fontSize: 13, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10, ...style }}>{children}</div>
}
function Label({ children }) {
    return <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{children}</label>
}
function Field({ label, value, onChange, placeholder, type = 'text' }) {
    return (
        <div>
            <Label>{label}</Label>
            <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{
                width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
                border: '1.5px solid #e5e7eb', background: '#fff', outline: 'none',
                boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit',
            }} />
        </div>
    )
}
