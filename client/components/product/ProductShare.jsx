'use client'
import { useState, useEffect } from 'react'

const T = '#0197a6'
const TL = '#f0fdfa'

export default function ProductShare({ product, price }) {
    const [open, setOpen]         = useState(false)
    const [step, setStep]         = useState('options') // 'name' | 'options'
    const [name, setName]         = useState('')
    const [email, setEmail]       = useState('')
    const [nameErr, setNameErr]   = useState('')
    const [copied, setCopied]     = useState(false)
    const [shared, setShared]     = useState(false)

    // Check if user name already collected
    useEffect(() => {
        const stored = localStorage.getItem('rabt_share_user')
        if (stored) {
            try { const u = JSON.parse(stored); setName(u.name || ''); setEmail(u.email || '') } catch {}
        }
    }, [])

    const productUrl = typeof window !== 'undefined' ? window.location.href : ''
    const shareUser  = typeof window !== 'undefined' ? (() => { try { return JSON.parse(localStorage.getItem('rabt_share_user') || '{}') } catch { return {} } })() : {}
    const isFirstTime = !shareUser.name

    function handleOpen() {
        if (isFirstTime) { setStep('name'); setOpen(true) }
        else { setStep('options'); setOpen(true) }
    }

    function saveName() {
        if (!name.trim()) { setNameErr('Naam daalna zaroori hai'); return }
        setNameErr('')
        localStorage.setItem('rabt_share_user', JSON.stringify({ name: name.trim(), email: email.trim() }))
        setStep('options')
    }

    function getShareText() {
        const uname = name.trim() || shareUser.name || ''
        const pname = product?.name || 'yeh product'
        const msg = uname
            ? `${uname} ne aapke liye Rabt Naturals ka "${pname}" recommend kiya hai! 🌿\n\nNatural skincare jo actually kaam karta hai. Check karo 👇`
            : `Rabt Naturals ka "${pname}" check karo! 🌿\nNatural skincare jo actually kaam karta hai 👇`
        return `${msg}\n${productUrl}`
    }

    function shareWhatsApp() {
        const text = encodeURIComponent(getShareText())
        window.open(`https://wa.me/?text=${text}`, '_blank')
        setShared(true)
        setTimeout(() => { setShared(false); setOpen(false) }, 1500)
    }

    function copyLink() {
        const text = getShareText()
        navigator.clipboard.writeText(text).then(() => {
            setCopied(true)
            setTimeout(() => { setCopied(false); setOpen(false) }, 1500)
        }).catch(() => {
            // fallback
            const ta = document.createElement('textarea')
            ta.value = text; document.body.appendChild(ta); ta.select()
            document.execCommand('copy'); document.body.removeChild(ta)
            setCopied(true)
            setTimeout(() => { setCopied(false); setOpen(false) }, 1500)
        })
    }

    async function nativeShare() {
        if (!navigator.share) { copyLink(); return }
        try {
            await navigator.share({ title: product?.name || 'Rabt Naturals', text: getShareText(), url: productUrl })
            setShared(true)
            setTimeout(() => { setShared(false); setOpen(false) }, 1000)
        } catch {}
    }

    const inp = { width: '100%', padding: '12px 14px', borderRadius: 12, fontSize: 14, border: `1.5px solid #e5e7eb`, outline: 'none', boxSizing: 'border-box', color: '#111827', fontFamily: 'inherit', background: '#fff', transition: 'border-color .15s' }

    return (
        <>
            {/* Share button — floating on product image */}
            <button
                onClick={handleOpen}
                title="Share this product"
                style={{ position: 'absolute', top: 64, right: 12, zIndex: 20, width: 44, height: 44, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(8px)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(0,0,0,0.12)', border: '1px solid rgba(255,255,255,0.8)', cursor: 'pointer', transition: 'transform 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0197a6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                </svg>
            </button>

            {/* Overlay */}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 9000, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>

                    {/* Sheet */}
                    <div
                        onClick={e => e.stopPropagation()}
                        style={{ background: '#fff', borderRadius: '24px 24px 0 0', width: '100%', maxWidth: 520, padding: '0 0 env(safe-area-inset-bottom,16px)', animation: 'slideUp .25s ease' }}>

                        {/* Handle */}
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0 0' }}>
                            <div style={{ width: 40, height: 4, borderRadius: 2, background: '#e5e7eb' }} />
                        </div>

                        {/* ── STEP 1: Name collection ── */}
                        {step === 'name' && (
                            <div style={{ padding: '16px 24px 28px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: `linear-gradient(135deg,${T},#017d89)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>✨</div>
                                    <div>
                                        <div style={{ fontWeight: 900, fontSize: 17, color: '#111827' }}>Share with Personal Touch</div>
                                        <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 2 }}>Apna naam dalo taaki recommendation personal lage</div>
                                    </div>
                                </div>

                                <div style={{ marginBottom: 14 }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                                        Aapka Naam <span style={{ color: '#ef4444' }}>*</span>
                                    </label>
                                    <input
                                        value={name}
                                        onChange={e => { setName(e.target.value); setNameErr('') }}
                                        placeholder="e.g. Priya Sharma"
                                        style={{ ...inp, borderColor: nameErr ? '#fca5a5' : '#e5e7eb' }}
                                        onFocus={e => e.target.style.borderColor = T}
                                        onBlur={e => e.target.style.borderColor = nameErr ? '#fca5a5' : '#e5e7eb'}
                                        autoFocus
                                    />
                                    {nameErr && <div style={{ fontSize: 12, color: '#ef4444', marginTop: 4 }}>⚠️ {nameErr}</div>}
                                </div>

                                <div style={{ marginBottom: 20 }}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                                        Email <span style={{ fontSize: 11, fontWeight: 500, textTransform: 'none', color: '#9ca3af' }}>(optional)</span>
                                    </label>
                                    <input
                                        type="email" value={email} onChange={e => setEmail(e.target.value)}
                                        placeholder="your@email.com"
                                        style={inp}
                                        onFocus={e => e.target.style.borderColor = T}
                                        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                    />
                                </div>

                                <button
                                    onClick={saveName}
                                    style={{ width: '100%', padding: '14px', background: `linear-gradient(135deg,${T},#017d89)`, border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 15, color: '#fff', cursor: 'pointer', boxShadow: '0 4px 16px rgba(1,151,166,0.3)' }}>
                                    Continue to Share →
                                </button>
                            </div>
                        )}

                        {/* ── STEP 2: Share options ── */}
                        {step === 'options' && (
                            <div style={{ padding: '16px 24px 28px' }}>
                                {/* Product preview */}
                                <div style={{ display: 'flex', gap: 12, alignItems: 'center', background: '#f9fafb', borderRadius: 16, padding: '14px 16px', marginBottom: 20, border: '1.5px solid #f3f4f6' }}>
                                    {product?.images?.[0]?.url && (
                                        <img src={product.images[0].url} alt="" style={{ width: 52, height: 52, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
                                    )}
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 800, fontSize: 14, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product?.name}</div>
                                        <div style={{ fontSize: 13, color: T, fontWeight: 700, marginTop: 2 }}>₹{price}</div>
                                    </div>
                                </div>

                                {/* Who's sharing */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                                    <div style={{ fontSize: 13, color: '#6b7280' }}>
                                        Sharing as <strong style={{ color: '#111827' }}>{name || shareUser.name}</strong>
                                    </div>
                                    <button onClick={() => setStep('name')} style={{ fontSize: 12, color: T, fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>Change</button>
                                </div>

                                {/* Share options */}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                                    {/* WhatsApp */}
                                    <button onClick={shareWhatsApp}
                                        style={{ padding: '14px 16px', background: shared ? '#f0fdf4' : 'linear-gradient(135deg,#25D366,#128C7E)', border: 'none', borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all .15s' }}>
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill={shared ? '#15803d' : 'white'}>
                                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                                        </svg>
                                        <span style={{ fontSize: 13, fontWeight: 800, color: shared ? '#15803d' : '#fff' }}>
                                            {shared ? '✓ Shared!' : 'WhatsApp'}
                                        </span>
                                    </button>

                                    {/* Copy Link */}
                                    <button onClick={copyLink}
                                        style={{ padding: '14px 16px', background: copied ? '#f0fdf4' : TL, border: `2px solid ${copied ? '#86efac' : T+'33'}`, borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, cursor: 'pointer', transition: 'all .15s' }}>
                                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={copied ? '#15803d' : T} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            {copied
                                                ? <><polyline points="20 6 9 17 4 12"/></>
                                                : <><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></>
                                            }
                                        </svg>
                                        <span style={{ fontSize: 13, fontWeight: 800, color: copied ? '#15803d' : T }}>
                                            {copied ? 'Copied!' : 'Copy Link'}
                                        </span>
                                    </button>
                                </div>

                                {/* More options (native share) */}
                                {typeof navigator !== 'undefined' && navigator.share && (
                                    <button onClick={nativeShare}
                                        style={{ width: '100%', padding: '13px', background: '#f9fafb', border: '1.5px solid #e5e7eb', borderRadius: 14, fontWeight: 700, fontSize: 14, color: '#374151', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                                            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                                        </svg>
                                        More Options
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
                @keyframes slideUp {
                    from { transform: translateY(100%); opacity: 0 }
                    to   { transform: translateY(0);    opacity: 1 }
                }
            `}</style>
        </>
    )
}
