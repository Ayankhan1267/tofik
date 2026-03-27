'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const P   = '#7c3aed'
const PD  = '#6d28d9'
const PL  = '#f5f3ff'
const BASE = 'https://rabtnaturals.com'
const HQ   = 'https://admin.rabtnaturals.com'

export default function InfluencerDashboard() {
    const router = useRouter()
    const [inf, setInf]           = useState(null)
    const [copied, setCopied]     = useState('')
    const [tab, setTab]           = useState('overview')

    // payout state
    const [payouts, setPayouts]         = useState([])
    const [payoutsLoaded, setPayoutsLoaded] = useState(false)
    const [showPayoutForm, setShowPayoutForm] = useState(false)
    const [payMethod, setPayMethod]     = useState('upi')
    const [payForm, setPayForm]         = useState({ amount: '', upi_id: '', bank_account: '', bank_ifsc: '', bank_name: '' })
    const [paySubmitting, setPaySubmitting] = useState(false)
    const [payError, setPayError]       = useState('')
    const [paySuccess, setPaySuccess]   = useState(false)

    useEffect(() => {
        try {
            const data = localStorage.getItem('rabt_influencer')
            if (!data) { router.replace('/influencer/login'); return }
            const parsed = JSON.parse(data)
            setInf(parsed)
            setPayForm(f => ({ ...f, amount: parsed.pending_payout || '' }))
        } catch { router.replace('/influencer/login') }
    }, [])

    useEffect(() => {
        if (tab === 'earnings' && inf && !payoutsLoaded) loadPayouts()
    }, [tab, inf])

    async function loadPayouts() {
        if (!inf) return
        try {
            const r = await fetch(`${HQ}/api/influencer-payout?influencer_id=${inf.id}`)
            if (r.ok) setPayouts(await r.json())
        } catch {}
        setPayoutsLoaded(true)
    }

    const logout = () => { localStorage.removeItem('rabt_influencer'); router.replace('/influencer/login') }

    const copy = (text, key) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopied(key)
            setTimeout(() => setCopied(''), 2000)
        })
    }

    async function submitPayout() {
        setPayError('')
        const amt = Number(payForm.amount)
        if (!amt || amt < 500) { setPayError('Minimum payout ₹500 hai'); return }
        if ((inf.pending_payout || 0) < amt) { setPayError('Balance se zyada amount request nahi kar sakte'); return }
        if (payMethod === 'upi' && !payForm.upi_id.trim()) { setPayError('UPI ID daalna zaroori hai'); return }
        if (payMethod === 'bank' && (!payForm.bank_account.trim() || !payForm.bank_ifsc.trim())) { setPayError('Account number aur IFSC daalna zaroori hai'); return }

        setPaySubmitting(true)
        try {
            const body = {
                influencer_id: inf.id,
                amount: amt,
                ...(payMethod === 'upi' ? { upi_id: payForm.upi_id.trim() } : { bank_account: payForm.bank_account.trim(), bank_ifsc: payForm.bank_ifsc.trim().toUpperCase(), bank_name: payForm.bank_name.trim() }),
            }
            const r = await fetch(`${HQ}/api/influencer-payout`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            })
            const d = await r.json()
            if (!r.ok) { setPayError(d.error || 'Failed'); setPaySubmitting(false); return }
            setPaySuccess(true)
            setShowPayoutForm(false)
            setPayouts(prev => [d.payout, ...prev])
        } catch { setPayError('Network error') }
        setPaySubmitting(false)
    }

    if (!inf) return (
        <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 32, height: 32, border: `3px solid ${PL}`, borderTopColor: P, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    )

    const refLink = `${BASE}?ref=${inf.referral_code}`
    const fmtCurrency = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)

    const STATS = [
        { icon: '🔗', label: 'Total Clicks',   value: inf.total_clicks  || 0,               color: '#3b82f6' },
        { icon: '🛍️', label: 'Total Orders',  value: inf.total_orders  || 0,               color: '#f97316' },
        { icon: '💰', label: 'Total Earnings', value: fmtCurrency(inf.total_earnings),       color: '#22c55e' },
        { icon: '⏳', label: 'Pending Payout', value: fmtCurrency(inf.pending_payout),       color: '#f59e0b' },
        { icon: '✅', label: 'Total Paid',      value: fmtCurrency(inf.total_paid),           color: P        },
        { icon: '📊', label: 'Commission',      value: (inf.commission_pct || 10) + '%',      color: PD       },
    ]

    const statusStyle = (s) => ({
        pending:  { bg: '#fefce8', color: '#92400e', border: '#fde68a' },
        paid:     { bg: '#f0fdf4', color: '#15803d', border: '#86efac' },
        rejected: { bg: '#fef2f2', color: '#991b1b', border: '#fecaca' },
    }[s] || { bg: '#f3f4f6', color: '#374151', border: '#e5e7eb' })

    const inp = { width: '100%', padding: '11px 12px', borderRadius: 10, fontSize: 13.5, border: '1.5px solid #e5e7eb', outline: 'none', boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit', background: '#fff' }

    return (
        <div style={{ background: '#faf9ff', minHeight: '100vh', paddingBottom: 40 }}>

            {/* Top Bar */}
            <div style={{ background: `linear-gradient(135deg,#2e1065,#4c1d95)`, color: '#fff' }}>
                <div style={{ maxWidth: 960, margin: '0 auto', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 44, height: 44, borderRadius: '50%', background: `linear-gradient(135deg,${P},#a855f7)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 900, border: '2px solid rgba(255,255,255,0.3)' }}>
                            {inf.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1 }}>{inf.name}</div>
                            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.6)', marginTop: 3 }}>✨ Rabt Influencer · {inf.commission_pct || 10}% Commission</div>
                        </div>
                    </div>
                    <button onClick={logout} style={{ fontSize: 12, fontWeight: 700, color: '#fca5a5', background: 'rgba(239,68,68,0.2)', border: 'none', borderRadius: 8, padding: '7px 14px', cursor: 'pointer' }}>
                        Logout
                    </button>
                </div>

                {/* Tabs */}
                <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', gap: 0, padding: '0 20px', overflowX: 'auto' }}>
                    {[['overview', '📊 Overview'], ['links', '🔗 My Links'], ['earnings', '💰 Earnings']].map(([id, label]) => (
                        <button key={id} onClick={() => setTab(id)} style={{ padding: '11px 18px', background: 'transparent', border: 'none', borderBottom: `3px solid ${tab === id ? '#c4b5fd' : 'transparent'}`, color: tab === id ? '#c4b5fd' : 'rgba(255,255,255,.6)', fontWeight: tab === id ? 800 : 500, fontSize: 13.5, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'inherit' }}>
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px' }}>

                {/* ── OVERVIEW ── */}
                {tab === 'overview' && (
                    <div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 12, marginBottom: 20 }}>
                            {STATS.map((s, i) => (
                                <div key={i} style={{ background: '#fff', borderRadius: 16, padding: '16px 14px', border: '1.5px solid #e5e7eb', textAlign: 'center' }}>
                                    <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
                                    <div style={{ fontWeight: 900, fontSize: 18, color: s.color, lineHeight: 1, marginBottom: 4 }}>{s.value}</div>
                                    <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600 }}>{s.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Referral Code Card */}
                        <div style={{ background: `linear-gradient(135deg,${P}18,${PD}10)`, borderRadius: 18, border: `1.5px solid ${P}44`, padding: '22px 20px', marginBottom: 16 }}>
                            <div style={{ fontWeight: 900, fontSize: 16, color: '#111827', marginBottom: 14 }}>🔗 Your Referral Details</div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                                <div style={{ background: '#fff', borderRadius: 14, padding: '14px 16px', border: `1.5px solid ${P}33` }}>
                                    <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 6 }}>Referral Code</div>
                                    <div style={{ fontWeight: 900, fontSize: 22, color: P, letterSpacing: 3, marginBottom: 10 }}>{inf.referral_code}</div>
                                    <button onClick={() => copy(inf.referral_code, 'code')} style={{ width: '100%', padding: '8px', background: copied === 'code' ? '#f0fdf4' : PL, border: `1px solid ${copied === 'code' ? '#86efac' : P + '44'}`, borderRadius: 8, fontSize: 12, fontWeight: 700, color: copied === 'code' ? '#15803d' : PD, cursor: 'pointer' }}>
                                        {copied === 'code' ? '✅ Copied!' : '📋 Copy Code'}
                                    </button>
                                </div>
                                <div style={{ background: '#fff', borderRadius: 14, padding: '14px 16px', border: `1.5px solid ${P}33` }}>
                                    <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', marginBottom: 6 }}>Referral Link</div>
                                    <div style={{ fontSize: 11.5, color: '#374151', wordBreak: 'break-all', marginBottom: 10, lineHeight: 1.5 }}>{refLink}</div>
                                    <button onClick={() => copy(refLink, 'link')} style={{ width: '100%', padding: '8px', background: copied === 'link' ? '#f0fdf4' : PL, border: `1px solid ${copied === 'link' ? '#86efac' : P + '44'}`, borderRadius: 8, fontSize: 12, fontWeight: 700, color: copied === 'link' ? '#15803d' : PD, cursor: 'pointer' }}>
                                        {copied === 'link' ? '✅ Copied!' : '🔗 Copy Link'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* How to use */}
                        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e5e7eb', padding: '18px 20px' }}>
                            <div style={{ fontWeight: 800, fontSize: 14, color: '#111827', marginBottom: 14 }}>💡 Apna Link / Code Kaise Use Karein?</div>
                            {[
                                ['📸', 'Instagram Story/Post mein apna link lagao ya bio mein rakh do'],
                                ['🎥', 'YouTube video description mein apna referral link add karo'],
                                ['💬', 'WhatsApp/Telegram pe followers ko apna code share karo — unhe discount milega'],
                                ['📱', 'Reels, Shorts ya Stories mein product review karo aur link mention karo'],
                            ].map(([ic, s], i) => (
                                <div key={i} style={{ display: 'flex', gap: 12, fontSize: 13, color: '#374151', marginBottom: 10, alignItems: 'flex-start' }}>
                                    <span style={{ fontSize: 18, flexShrink: 0 }}>{ic}</span>
                                    <span style={{ lineHeight: 1.5 }}>{s}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── LINKS ── */}
                {tab === 'links' && (
                    <div>
                        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e5e7eb', padding: '22px 20px', marginBottom: 16 }}>
                            <div style={{ fontWeight: 900, fontSize: 17, color: '#111827', marginBottom: 18 }}>Shareable Links</div>
                            {[
                                { label: 'Main Store Link', url: refLink, desc: 'Ye link share karo — jab koi isse click karke kuch bhi kharide, commission milega' },
                                { label: 'Skin Analysis Link', url: `${BASE}/skin-analysis?ref=${inf.referral_code}`, desc: 'Followers ko free AI skin analysis karne do — analysis ke baad products recommend honge' },
                                { label: 'Products Page', url: `${BASE}/products?ref=${inf.referral_code}`, desc: 'Seedha products page pe bhejo' },
                            ].map((item, i) => (
                                <div key={i} style={{ marginBottom: i < 2 ? 16 : 0, padding: '16px', background: '#f9fafb', borderRadius: 14, border: '1.5px solid #f3f4f6' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                                        <div>
                                            <div style={{ fontWeight: 800, fontSize: 14, color: '#111827' }}>{item.label}</div>
                                            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 3 }}>{item.desc}</div>
                                        </div>
                                        <button onClick={() => copy(item.url, item.label)} style={{ flexShrink: 0, padding: '7px 14px', background: copied === item.label ? '#f0fdf4' : PL, border: `1px solid ${copied === item.label ? '#86efac' : P + '44'}`, borderRadius: 8, fontSize: 12, fontWeight: 700, color: copied === item.label ? '#15803d' : PD, cursor: 'pointer' }}>
                                            {copied === item.label ? '✅ Copied!' : '📋 Copy'}
                                        </button>
                                    </div>
                                    <div style={{ fontSize: 12, color: '#6b7280', background: '#fff', borderRadius: 8, padding: '8px 10px', border: '1px solid #e5e7eb', wordBreak: 'break-all', fontFamily: 'monospace' }}>
                                        {item.url}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div style={{ background: `linear-gradient(135deg,${P},${PD})`, borderRadius: 16, padding: '20px', color: '#fff', textAlign: 'center' }}>
                            <div style={{ fontSize: 13, color: 'rgba(255,255,255,.75)', marginBottom: 6 }}>Share Discount Code</div>
                            <div style={{ fontSize: 36, fontWeight: 900, letterSpacing: 6, marginBottom: 10 }}>{inf.referral_code}</div>
                            <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,.75)', marginBottom: 14 }}>Followers is code se order karein — unhe special discount + aapko commission</div>
                            <button onClick={() => copy(`Rabt Naturals pe natural skincare try karo! Mere code ${inf.referral_code} se order karo aur special discount pao 🌿\n${refLink}`, 'share')}
                                style={{ padding: '10px 24px', background: 'rgba(255,255,255,.2)', border: '1.5px solid rgba(255,255,255,.3)', borderRadius: 10, color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                                {copied === 'share' ? '✅ Caption Copied!' : '📱 Copy Instagram Caption'}
                            </button>
                        </div>
                    </div>
                )}

                {/* ── EARNINGS ── */}
                {tab === 'earnings' && (
                    <div>
                        {/* Summary */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 12, marginBottom: 20 }}>
                            {[
                                { icon: '💰', label: 'Total Earned',   value: fmtCurrency(inf.total_earnings), color: '#22c55e', bg: '#f0fdf4' },
                                { icon: '⏳', label: 'Pending Payout', value: fmtCurrency(inf.pending_payout), color: '#f59e0b', bg: '#fefce8' },
                                { icon: '✅', label: 'Total Paid Out', value: fmtCurrency(inf.total_paid),      color: P,         bg: PL       },
                            ].map((s, i) => (
                                <div key={i} style={{ background: s.bg, borderRadius: 16, padding: '18px 16px', border: `1.5px solid ${s.color}33`, textAlign: 'center' }}>
                                    <div style={{ fontSize: 26, marginBottom: 8 }}>{s.icon}</div>
                                    <div style={{ fontWeight: 900, fontSize: 20, color: s.color, lineHeight: 1, marginBottom: 4 }}>{s.value}</div>
                                    <div style={{ fontSize: 11.5, color: '#6b7280', fontWeight: 600 }}>{s.label}</div>
                                </div>
                            ))}
                        </div>

                        {/* Payout Request Button */}
                        {paySuccess && (
                            <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 14, padding: '14px 18px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
                                <span style={{ fontSize: 22 }}>✅</span>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: 14, color: '#15803d' }}>Payout Request Send Ho Gaya!</div>
                                    <div style={{ fontSize: 12.5, color: '#166534', marginTop: 2 }}>Rabt team 3–5 business days mein process karegi.</div>
                                </div>
                            </div>
                        )}

                        {!showPayoutForm ? (
                            <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e5e7eb', padding: '20px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                                <div>
                                    <div style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>💸 Payout Request Karo</div>
                                    <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 4 }}>
                                        Available: <strong style={{ color: '#f59e0b' }}>{fmtCurrency(inf.pending_payout)}</strong> · Minimum ₹500
                                    </div>
                                </div>
                                <button
                                    onClick={() => { setShowPayoutForm(true); setPaySuccess(false); setPayError('') }}
                                    disabled={(inf.pending_payout || 0) < 500}
                                    style={{ padding: '11px 22px', background: (inf.pending_payout || 0) >= 500 ? `linear-gradient(135deg,${P},${PD})` : '#e5e7eb', border: 'none', borderRadius: 10, color: (inf.pending_payout || 0) >= 500 ? '#fff' : '#9ca3af', fontWeight: 800, fontSize: 14, cursor: (inf.pending_payout || 0) >= 500 ? 'pointer' : 'not-allowed' }}>
                                    Request Payout →
                                </button>
                            </div>
                        ) : (
                            <div style={{ background: '#fff', borderRadius: 16, border: `1.5px solid ${P}44`, padding: '22px 20px', marginBottom: 16 }}>
                                <div style={{ fontWeight: 900, fontSize: 16, color: '#111827', marginBottom: 16 }}>💸 Payout Request Form</div>

                                {/* Amount */}
                                <div style={{ marginBottom: 14 }}>
                                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                                        Amount (max {fmtCurrency(inf.pending_payout)})
                                    </label>
                                    <input type="number" value={payForm.amount} onChange={e => setPayForm(f => ({ ...f, amount: e.target.value }))}
                                        placeholder="e.g. 500" style={inp} min="500" max={inf.pending_payout || 0} />
                                </div>

                                {/* Payment method toggle */}
                                <div style={{ marginBottom: 14 }}>
                                    <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>Payment Method</label>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        {[['upi', '📲 UPI'], ['bank', '🏦 Bank Transfer']].map(([v, l]) => (
                                            <button key={v} onClick={() => setPayMethod(v)}
                                                style={{ flex: 1, padding: '10px', background: payMethod === v ? PL : '#f9fafb', border: `1.5px solid ${payMethod === v ? P + '66' : '#e5e7eb'}`, borderRadius: 10, fontWeight: 700, fontSize: 13, color: payMethod === v ? PD : '#6b7280', cursor: 'pointer' }}>
                                                {l}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* UPI fields */}
                                {payMethod === 'upi' && (
                                    <div style={{ marginBottom: 14 }}>
                                        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>UPI ID</label>
                                        <input value={payForm.upi_id} onChange={e => setPayForm(f => ({ ...f, upi_id: e.target.value }))}
                                            placeholder="yourname@upi" style={inp} />
                                    </div>
                                )}

                                {/* Bank fields */}
                                {payMethod === 'bank' && (
                                    <>
                                        <div style={{ marginBottom: 12 }}>
                                            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>Account Holder Name</label>
                                            <input value={payForm.bank_name} onChange={e => setPayForm(f => ({ ...f, bank_name: e.target.value }))}
                                                placeholder="As per bank records" style={inp} />
                                        </div>
                                        <div style={{ marginBottom: 12 }}>
                                            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>Account Number</label>
                                            <input value={payForm.bank_account} onChange={e => setPayForm(f => ({ ...f, bank_account: e.target.value }))}
                                                placeholder="e.g. 1234567890" style={inp} />
                                        </div>
                                        <div style={{ marginBottom: 14 }}>
                                            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>IFSC Code</label>
                                            <input value={payForm.bank_ifsc} onChange={e => setPayForm(f => ({ ...f, bank_ifsc: e.target.value.toUpperCase() }))}
                                                placeholder="e.g. SBIN0001234" style={{ ...inp, letterSpacing: 2 }} />
                                        </div>
                                    </>
                                )}

                                {payError && (
                                    <div style={{ background: '#fef2f2', border: '1.5px solid #fecaca', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#dc2626', marginBottom: 12 }}>
                                        ⚠️ {payError}
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: 10 }}>
                                    <button onClick={() => { setShowPayoutForm(false); setPayError('') }}
                                        style={{ flex: 1, padding: '12px', background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 10, fontWeight: 700, fontSize: 13.5, color: '#6b7280', cursor: 'pointer' }}>
                                        Cancel
                                    </button>
                                    <button onClick={submitPayout} disabled={paySubmitting}
                                        style={{ flex: 2, padding: '12px', background: paySubmitting ? '#e5e7eb' : `linear-gradient(135deg,${P},${PD})`, border: 'none', borderRadius: 10, fontWeight: 800, fontSize: 13.5, color: paySubmitting ? '#9ca3af' : '#fff', cursor: paySubmitting ? 'not-allowed' : 'pointer' }}>
                                        {paySubmitting ? 'Submitting…' : '💸 Submit Request'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Payout History */}
                        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e5e7eb', padding: '20px', marginBottom: 16 }}>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827', marginBottom: 14 }}>📋 Payout History</div>
                            {!payoutsLoaded ? (
                                <div style={{ textAlign: 'center', padding: '24px 0', color: '#9ca3af', fontSize: 13 }}>Loading…</div>
                            ) : payouts.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '24px 0', color: '#9ca3af', fontSize: 13 }}>Abhi koi payout request nahi hai</div>
                            ) : payouts.map((p) => {
                                const ss = statusStyle(p.status)
                                return (
                                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', background: '#f9fafb', borderRadius: 12, marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
                                        <div>
                                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>{fmtCurrency(p.amount)}</div>
                                            <div style={{ fontSize: 11.5, color: '#6b7280', marginTop: 2 }}>
                                                {p.upi_id ? `UPI: ${p.upi_id}` : p.bank_account ? `Bank: ••••${p.bank_account.slice(-4)}` : ''}
                                                {' · '}{new Date(p.requested_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </div>
                                            {p.notes && <div style={{ fontSize: 11.5, color: '#6b7280', marginTop: 2 }}>Note: {p.notes}</div>}
                                        </div>
                                        <span style={{ fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, background: ss.bg, color: ss.color, border: `1px solid ${ss.border}`, textTransform: 'capitalize' }}>
                                            {p.status === 'paid' ? '✅ Paid' : p.status === 'rejected' ? '❌ Rejected' : '⏳ Pending'}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Commission info */}
                        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e5e7eb', padding: '20px' }}>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827', marginBottom: 14 }}>💳 Commission Details</div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {[
                                    ['Commission Rate', `${inf.commission_pct || 10}% per sale`],
                                    ['Payout Schedule', 'Request ke 3–5 business days mein'],
                                    ['Payment Method', 'UPI / Bank Transfer'],
                                    ['Min Payout', '₹500'],
                                ].map(([k, v]) => (
                                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 14px', background: '#f9fafb', borderRadius: 10 }}>
                                        <span style={{ fontSize: 13, color: '#6b7280', fontWeight: 600 }}>{k}</span>
                                        <span style={{ fontSize: 13, color: '#111827', fontWeight: 700 }}>{v}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    )
}
