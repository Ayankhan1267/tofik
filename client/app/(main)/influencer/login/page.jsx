'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const P  = '#7c3aed'
const PD = '#6d28d9'
const PL = '#f5f3ff'
const HQ = 'https://admin.rabtnaturals.com'

export default function InfluencerLoginPage() {
    const router = useRouter()
    const [email, setEmail]         = useState('')
    const [loginCode, setLoginCode] = useState('')
    const [loading, setLoading]     = useState(false)
    const [error, setError]         = useState('')

    const submit = async () => {
        if (!email.trim() || !loginCode.trim()) { setError('Email aur login code dono required hain'); return }
        setError('')
        setLoading(true)
        try {
            const res  = await fetch(`${HQ}/api/influencer-login`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim().toLowerCase(), login_code: loginCode.trim() }),
            })
            const data = await res.json()
            if (!res.ok) { setError(data.error || 'Login failed'); setLoading(false); return }
            localStorage.setItem('rabt_influencer', JSON.stringify(data.influencer))
            router.push('/influencer/dashboard')
        } catch { setError('Network error. Please try again.') }
        setLoading(false)
    }

    return (
        <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: '#faf9ff' }}>
            <div style={{ width: '100%', maxWidth: 420 }}>

                {/* Logo area */}
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: `linear-gradient(135deg,${P},${PD})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 16px' }}>✨</div>
                    <div style={{ fontWeight: 900, fontSize: 24, color: '#111827', marginBottom: 6 }}>Influencer Login</div>
                    <div style={{ fontSize: 13.5, color: '#6b7280' }}>Apna dashboard access karo</div>
                </div>

                <div style={{ background: '#fff', borderRadius: 20, border: '1.5px solid #e5e7eb', padding: '28px 24px', boxShadow: '0 4px 24px rgba(0,0,0,.07)' }}>
                    <div style={{ marginBottom: 16 }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>Email Address</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                            placeholder="your@email.com"
                            style={{ width: '100%', padding: '13px 14px', borderRadius: 10, fontSize: 14, border: '1.5px solid #e5e7eb', outline: 'none', boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit' }}
                            onFocus={e => e.target.style.borderColor = P} onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                        />
                    </div>
                    <div style={{ marginBottom: 8 }}>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>Login Code</label>
                        <input type="text" value={loginCode} onChange={e => setLoginCode(e.target.value)}
                            placeholder="HQ se mila code dalein"
                            onKeyDown={e => e.key === 'Enter' && submit()}
                            style={{ width: '100%', padding: '13px 14px', borderRadius: 10, fontSize: 14, border: '1.5px solid #e5e7eb', outline: 'none', boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit', letterSpacing: 2 }}
                            onFocus={e => e.target.style.borderColor = P} onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                        />
                        <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 5 }}>Approval ke baad Rabt team WhatsApp pe login code bhejti hai</div>
                    </div>

                    {error && (
                        <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginBottom: 12 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    <button onClick={submit} disabled={loading} style={{ width: '100%', padding: '15px', background: loading ? PL : `linear-gradient(135deg,${P},${PD})`, border: 'none', borderRadius: 12, fontWeight: 900, fontSize: 15, color: loading ? PD : '#fff', cursor: loading ? 'not-allowed' : 'pointer', marginTop: 8 }}>
                        {loading ? 'Logging in…' : '→ Login to Dashboard'}
                    </button>

                    <div style={{ textAlign: 'center', marginTop: 18, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
                        <span style={{ fontSize: 13, color: '#6b7280' }}>Abhi member nahi? </span>
                        <a href="/influencer" style={{ fontSize: 13, fontWeight: 700, color: P, textDecoration: 'none' }}>Apply Karo →</a>
                    </div>
                </div>
            </div>
        </div>
    )
}
