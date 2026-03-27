'use client'
import { useState } from 'react'

const P  = '#7c3aed'
const PD = '#6d28d9'
const PL = '#f5f3ff'
const HQ = 'https://admin.rabtnaturals.com'

const NICHES = ['Skincare & Beauty', 'Health & Wellness', 'Lifestyle', 'Fashion', 'Fitness', 'Ayurveda & Natural Living', 'Mom & Baby Care', 'Other']
const FOLLOWERS = ['Under 1K', '1K – 10K', '10K – 50K', '50K – 200K', '200K – 1M', '1M+']
const PLATFORMS = ['Instagram', 'YouTube', 'both Instagram & YouTube', 'Other']

const PERKS = [
    { icon: '💰', title: 'Up to 20% Commission', desc: 'Har sale pe direct earning — jitni zyada sales, utni zyada income.' },
    { icon: '🔗', title: 'Unique Referral Link + Code', desc: 'Apna personal link aur discount code — followers ko share karo.' },
    { icon: '📊', title: 'Live Dashboard', desc: 'Clicks, orders, earnings — sab real-time track karo apne panel mein.' },
    { icon: '🌿', title: 'Free Products to Review', desc: 'Approved influencers ko testing ke liye Rabt products milte hain.' },
    { icon: '🎯', title: 'Brand Collab & Features', desc: 'Rabt ke official pages pe featured hone ka mauka.' },
    { icon: '💳', title: 'Monthly Payouts', desc: 'Har mahine seedha bank transfer — koi deduction nahi.' },
]

const inp = {
    width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14,
    border: '1.5px solid #e5e7eb', background: '#fff', outline: 'none',
    boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit',
}

export default function InfluencerPage() {
    const [step, setStep]       = useState(1)
    const [loading, setLoading] = useState(false)
    const [error, setError]     = useState('')
    const [code, setCode]       = useState('')

    const [form, setForm] = useState({
        name: '', email: '', phone: '',
        instagram: '', youtube: '', other_platform: '',
        niche: '', followers_count: '', message: '',
    })
    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const validate = () => {
        if (!form.name.trim())  return 'Full name required'
        if (!form.email.trim()) return 'Email required'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Invalid email'
        if (!form.phone.trim()) return 'Phone required'
        if (!/^\+?[0-9]{10,13}$/.test(form.phone.replace(/[\s-]/g, ''))) return 'Invalid phone'
        if (!form.instagram.trim() && !form.youtube.trim()) return 'At least one social handle required'
        if (!form.niche) return 'Please select your niche'
        if (!form.followers_count) return 'Please select follower range'
        return null
    }

    const submit = async () => {
        const err = validate()
        if (err) { setError(err); return }
        setError('')
        setLoading(true)
        try {
            const res  = await fetch(`${HQ}/api/influencer-apply`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            })
            const data = await res.json()
            if (!res.ok) { setError(data.error || 'Submission failed'); setLoading(false); return }
            setCode(data.referral_code || '')
            setStep(2)
        } catch { setError('Network error. Please try again.') }
        setLoading(false)
    }

    // ── Success ───────────────────────────────────────────
    if (step === 2) return (
        <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <div style={{ maxWidth: 460, width: '100%', textAlign: 'center' }}>
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: `linear-gradient(135deg,${P},${PD})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, margin: '0 auto 20px' }}>🎉</div>
                <h2 style={{ fontSize: 26, fontWeight: 900, color: '#111827', marginBottom: 8 }}>Application Submitted!</h2>
                <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.7, marginBottom: 20 }}>
                    Shukriya <strong>{form.name}</strong>! Hamari team 2–3 working days mein review karegi aur WhatsApp/email pe update degi.
                </p>
                {code && (
                    <div style={{ background: PL, border: `1.5px solid ${P}44`, borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#6d28d9', textTransform: 'uppercase', marginBottom: 8 }}>Aapka Tentative Referral Code</div>
                        <div style={{ fontSize: 28, fontWeight: 900, color: P, letterSpacing: 3 }}>{code}</div>
                        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 6 }}>Approval ke baad activate ho jayega</div>
                    </div>
                )}
                <div style={{ background: '#f9fafb', borderRadius: 14, padding: 18, textAlign: 'left', marginBottom: 24 }}>
                    <div style={{ fontWeight: 800, color: '#374151', marginBottom: 10, fontSize: 13 }}>AAGE KYA HOGA?</div>
                    {[
                        ['📞', 'Team aapko WhatsApp pe contact karegi'],
                        ['✅', 'Application approve hone par dashboard access milega'],
                        ['🔗', 'Aapka unique referral link + code activate hoga'],
                        ['💰', 'Pehli sale ke baad commission track hoga'],
                    ].map(([ic, s], i) => (
                        <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: '#374151', marginBottom: 8 }}>
                            <span>{ic}</span><span>{s}</span>
                        </div>
                    ))}
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                    <a href="/influencer/login" style={{ display: 'inline-block', background: `linear-gradient(135deg,${P},${PD})`, color: '#fff', textDecoration: 'none', borderRadius: 12, padding: '12px 28px', fontWeight: 800, fontSize: 14 }}>Go to Login</a>
                    <a href="/" style={{ display: 'inline-block', background: '#f3f4f6', color: '#374151', textDecoration: 'none', borderRadius: 12, padding: '12px 28px', fontWeight: 800, fontSize: 14 }}>Back to Home</a>
                </div>
            </div>
        </div>
    )

    // ── Main Page ─────────────────────────────────────────
    return (
        <div style={{ background: '#faf9ff', minHeight: '100vh', paddingBottom: 72 }}>

            {/* Hero */}
            <div style={{ background: 'linear-gradient(135deg,#2e1065 0%,#4c1d95 50%,#5b21b6 100%)', padding: '52px 20px 68px', textAlign: 'center', color: '#fff', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 20% 50%,rgba(167,139,250,.15) 0%,transparent 60%),radial-gradient(circle at 80% 20%,rgba(124,58,237,.2) 0%,transparent 50%)', pointerEvents: 'none' }} />
                <div style={{ position: 'relative' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(167,139,250,0.25)', border: '1px solid rgba(167,139,250,0.4)', borderRadius: 20, padding: '6px 16px', fontSize: 12, fontWeight: 700, marginBottom: 18, color: '#c4b5fd', letterSpacing: '0.04em' }}>
                        ✨ Influencer Program
                    </div>
                    <h1 style={{ fontSize: 'clamp(24px,5vw,40px)', fontWeight: 900, margin: '0 0 14px', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                        Share Karo. Inspire Karo.<br />
                        <span style={{ color: '#c4b5fd' }}>Unlimited Earn Karo.</span>
                    </h1>
                    <p style={{ margin: '0 auto 28px', fontSize: 15, color: 'rgba(255,255,255,.75)', lineHeight: 1.7, maxWidth: 540 }}>
                        Apne followers ko Rabt Naturals ke AI-backed natural skincare se milwao — aur har sale pe <strong style={{ color: '#fff' }}>up to 20% commission</strong> earn karo.
                    </p>
                    <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {[['✨', 'Up to 20%', 'Commission'], ['🔗', 'Unique', 'Ref Link'], ['📊', 'Live', 'Dashboard'], ['🌿', 'Free', 'Products'], ['💳', 'Monthly', 'Payouts']].map(([e, v, l]) => (
                            <div key={l} style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.15)', borderRadius: 14, padding: '12px 16px', textAlign: 'center', minWidth: 76 }}>
                                <div style={{ fontSize: 18, marginBottom: 4 }}>{e}</div>
                                <div style={{ fontWeight: 900, fontSize: 15, lineHeight: 1 }}>{v}</div>
                                <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.5)', marginTop: 3 }}>{l}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div style={{ maxWidth: 960, margin: '-28px auto 0', padding: '0 16px' }}>

                {/* How it works */}
                <div style={{ background: '#fff', borderRadius: 20, border: '1.5px solid #e5e7eb', padding: '26px 22px', marginBottom: 18, boxShadow: '0 4px 24px rgba(0,0,0,.05)' }}>
                    <div style={{ textAlign: 'center', marginBottom: 22 }}>
                        <div style={{ fontWeight: 900, fontSize: 19, color: '#111827', marginBottom: 4 }}>Kaise Kaam Karta Hai?</div>
                        <div style={{ fontSize: 13, color: '#9ca3af' }}>3 simple steps mein start karo</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14 }}>
                        {[
                            { step: '01', icon: '📝', title: 'Apply Karo', desc: 'Neeche form bharo — 2 minute ka kaam hai.' },
                            { step: '02', icon: '✅', title: 'Approve Hao', desc: 'Team verify karegi aur aapka account + referral code activate karega.' },
                            { step: '03', icon: '💸', title: 'Share & Earn', desc: 'Apna link/code share karo — har purchase pe commission seedha aapke account mein.' },
                        ].map(h => (
                            <div key={h.step} style={{ textAlign: 'center', padding: '20px 14px', borderRadius: 14, background: '#faf9ff', border: '1.5px solid #ede9fe', position: 'relative' }}>
                                <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', background: `linear-gradient(135deg,${P},${PD})`, color: '#fff', fontSize: 10, fontWeight: 900, borderRadius: 20, padding: '3px 10px' }}>STEP {h.step}</div>
                                <div style={{ fontSize: 32, margin: '10px 0 10px' }}>{h.icon}</div>
                                <div style={{ fontWeight: 800, fontSize: 14, color: '#111827', marginBottom: 5 }}>{h.title}</div>
                                <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>{h.desc}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Perks */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(270px,1fr))', gap: 12, marginBottom: 18 }}>
                    {PERKS.map(b => (
                        <div key={b.title} style={{ background: '#fff', borderRadius: 14, padding: '16px 18px', border: '1.5px solid #e5e7eb', display: 'flex', gap: 14 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: PL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{b.icon}</div>
                            <div>
                                <div style={{ fontWeight: 800, fontSize: 13.5, color: '#111827', marginBottom: 3 }}>{b.title}</div>
                                <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>{b.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Who can join */}
                <div style={{ background: '#fff', borderRadius: 18, border: '1.5px solid #e5e7eb', padding: '20px 22px', marginBottom: 18 }}>
                    <div style={{ fontWeight: 900, fontSize: 16, color: '#111827', marginBottom: 14 }}>Kaun Apply Kar Sakta Hai?</div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                        {['💄 Beauty Influencer', '🌿 Skincare Creator', '📱 Instagram Creator', '🎥 YouTuber', '🧘 Wellness Blogger', '👗 Lifestyle Creator', '🇮🇳 Any Indian Creator'].map(t => (
                            <div key={t} style={{ padding: '7px 15px', borderRadius: 20, background: PL, color: PD, fontWeight: 700, fontSize: 12.5, border: `1.5px solid ${P}33` }}>{t}</div>
                        ))}
                    </div>
                    <div style={{ padding: '12px 16px', background: '#fefce8', borderRadius: 10, border: '1.5px solid #fde68a', fontSize: 13, color: '#92400e', display: 'flex', gap: 8 }}>
                        <span>💡</span>
                        <span>Minimum follower count ki zaroorat nahi! Micro-influencers (even 1K followers) bhi apply kar sakte hain. Quality engagement matters more.</span>
                    </div>
                </div>

                {/* Form */}
                <div style={{ background: '#fff', borderRadius: 20, border: '1.5px solid #e5e7eb', padding: '28px 22px', boxShadow: '0 4px 32px rgba(0,0,0,.07)' }}>
                    <div style={{ fontWeight: 900, fontSize: 22, color: '#111827', marginBottom: 4 }}>Apply as Influencer</div>
                    <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 26 }}>2 minute mein form bharo — team 2–3 din mein contact karegi</div>

                    <Label2>👤 Personal Details</Label2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: 20 }}>
                        <Field label="Full Name *"  value={form.name}  onChange={v => set('name', v)}  placeholder="Aapka naam" />
                        <Field label="Email *"      value={form.email} onChange={v => set('email', v)} placeholder="your@email.com" type="email" />
                        <Field label="Phone *"      value={form.phone} onChange={v => set('phone', v)} placeholder="+91 98765 43210" type="tel" />
                    </div>

                    <Label2>📱 Social Media Handles</Label2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: 20 }}>
                        <Field label="Instagram *" value={form.instagram} onChange={v => set('instagram', v)} placeholder="@yourhandle" />
                        <Field label="YouTube (optional)" value={form.youtube} onChange={v => set('youtube', v)} placeholder="youtube.com/c/..." />
                        <Field label="Other Platform" value={form.other_platform} onChange={v => set('other_platform', v)} placeholder="TikTok, Moj, ShareChat…" />
                    </div>

                    <Label2>🎯 About Your Audience</Label2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 12, marginBottom: 20 }}>
                        <div>
                            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Niche *</label>
                            <select value={form.niche} onChange={e => set('niche', e.target.value)} style={inp}>
                                <option value="">Select…</option>
                                {NICHES.map(n => <option key={n} value={n}>{n}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Followers *</label>
                            <select value={form.followers_count} onChange={e => set('followers_count', e.target.value)} style={inp}>
                                <option value="">Select…</option>
                                {FOLLOWERS.map(f => <option key={f} value={f}>{f}</option>)}
                            </select>
                        </div>
                    </div>

                    <Label2>💬 Message (Optional)</Label2>
                    <textarea value={form.message} onChange={e => set('message', e.target.value)}
                        placeholder="Apne content aur audience ke baare mein batayen…"
                        rows={3} style={{ ...inp, resize: 'vertical', marginBottom: 8 }} />

                    {error && (
                        <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginBottom: 8 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <button onClick={submit} disabled={loading} style={{ width: '100%', marginTop: 12, padding: '16px', background: loading ? PL : `linear-gradient(135deg,${P},${PD})`, border: 'none', borderRadius: 14, fontWeight: 900, fontSize: 15, color: loading ? PD : '#fff', cursor: loading ? 'not-allowed' : 'pointer' }}>
                        {loading ? 'Submitting…' : '✨ Submit Application'}
                    </button>

                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
                        {['🔒 100% Safe', '💰 No Hidden Fees', '✅ Free to Join'].map(t => (
                            <span key={t} style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600 }}>{t}</span>
                        ))}
                    </div>

                    <div style={{ textAlign: 'center', marginTop: 16, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
                        <span style={{ fontSize: 13, color: '#6b7280' }}>Already a member? </span>
                        <a href="/influencer/login" style={{ fontSize: 13, fontWeight: 700, color: P, textDecoration: 'none' }}>Login to Dashboard →</a>
                    </div>
                </div>
            </div>
        </div>
    )
}

function Label2({ children }) {
    return <div style={{ fontWeight: 800, fontSize: 12.5, color: '#374151', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>{children}</div>
}
function Field({ label, value, onChange, placeholder, type = 'text' }) {
    return (
        <div>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</label>
            <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14, border: '1.5px solid #e5e7eb', background: '#fff', outline: 'none', boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit' }} />
        </div>
    )
}
