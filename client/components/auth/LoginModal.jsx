'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { useLogin, useVerifyOtp, useUpdateProfile } from '../../hooks/useAuth'

const T  = '#0197a6'
const TL = '#f0fdfa'

const inp = {
    width: '100%', padding: '14px 16px', borderRadius: 14, fontSize: 15,
    border: '2px solid #e5e7eb', outline: 'none', boxSizing: 'border-box',
    color: '#111827', fontFamily: 'inherit', background: '#f9fafb',
    transition: 'all .2s',
}

export default function LoginModal({ isOpen, onClose, onLogin }) {
    const [step, setStep]               = useState('phone') // phone | otp | profile
    const [phone, setPhone]             = useState('')
    const [otp, setOtp]                 = useState('')
    const [userName, setUserName]       = useState('')
    const [userEmail, setUserEmail]     = useState('')
    const [nameErr, setNameErr]         = useState('')
    const [notify, setNotify]           = useState(false)
    const [savedUser, setSavedUser]     = useState(null)

    const loginMutation      = useLogin()
    const verifyOtpMutation  = useVerifyOtp()
    const updateProfile      = useUpdateProfile()

    const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`

    function handlePhoneSubmit(e) {
        e.preventDefault()
        if (!phone || phone.length < 10) return
        loginMutation.mutate(formattedPhone, { onSuccess: () => setStep('otp') })
    }

    function handleOtpSubmit(e) {
        e.preventDefault()
        if (otp.length !== 6) return
        verifyOtpMutation.mutate(
            { phoneNumber: formattedPhone, otp },
            {
                onSuccess: (data) => {
                    const user = data?.data
                    setSavedUser(user)
                    // If user has no name yet (new user), ask for it
                    const isNew = !user?.name && !localStorage.getItem('rabt_name_collected')
                    if (isNew) {
                        setStep('profile')
                    } else {
                        onLogin({ phone, notify, user })
                        handleClose()
                    }
                }
            }
        )
    }

    function handleProfileSubmit() {
        if (!userName.trim()) { setNameErr('Naam daalna zaroori hai'); return }
        setNameErr('')
        const updates = { name: userName.trim(), ...(userEmail.trim() ? { email: userEmail.trim() } : {}) }
        updateProfile.mutate(updates, {
            onSuccess: () => {
                localStorage.setItem('rabt_name_collected', '1')
                // Also store for share feature
                localStorage.setItem('rabt_share_user', JSON.stringify({ name: userName.trim(), email: userEmail.trim() }))
                onLogin({ phone, notify, user: { ...savedUser, ...updates } })
                handleClose()
            },
            onError: () => {
                // Even if update fails, proceed
                localStorage.setItem('rabt_name_collected', '1')
                onLogin({ phone, notify, user: savedUser })
                handleClose()
            }
        })
    }

    function handleClose() {
        setStep('phone'); setPhone(''); setOtp(''); setUserName(''); setUserEmail('')
        setNameErr(''); setNotify(false); setSavedUser(null)
        onClose()
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent
                className="p-0 overflow-hidden border-0 shadow-none"
                style={{ width: '95vw', maxWidth: 460, borderRadius: 28, boxShadow: '0 24px 80px rgba(0,0,0,0.18)' }}
                showCloseButton={false}>

                <DialogHeader><DialogTitle /></DialogHeader>

                {/* Close button */}
                <button onClick={handleClose} style={{ position: 'absolute', top: 16, right: 16, zIndex: 40, width: 34, height: 34, borderRadius: '50%', background: 'rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>

                {/* ── PHONE STEP ── */}
                {step === 'phone' && (
                    <div>
                        {/* Hero banner */}
                        <div style={{ background: `linear-gradient(135deg,${T},#017d89)`, padding: '32px 28px 28px', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                            <div style={{ position: 'absolute', bottom: -30, left: -10, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <div style={{ fontSize: 36, marginBottom: 10 }}>🌿</div>
                                <div style={{ color: '#fff', fontWeight: 900, fontSize: 22, lineHeight: 1.2, marginBottom: 6 }}>Welcome to Rabt Naturals</div>
                                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13.5 }}>Login karein ya naya account banayein</div>
                            </div>
                        </div>

                        {/* Form */}
                        <form onSubmit={handlePhoneSubmit} style={{ padding: '28px 28px 32px' }}>
                            <div style={{ marginBottom: 16 }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>Mobile Number</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 0, border: '2px solid #e5e7eb', borderRadius: 14, overflow: 'hidden', background: '#f9fafb', transition: 'border-color .2s' }}
                                    onFocusCapture={e => e.currentTarget.style.borderColor = T}
                                    onBlurCapture={e => e.currentTarget.style.borderColor = '#e5e7eb'}>
                                    <div style={{ padding: '14px 14px', fontSize: 15, fontWeight: 700, color: '#374151', background: 'transparent', borderRight: '1px solid #e5e7eb', flexShrink: 0 }}>🇮🇳 +91</div>
                                    <input
                                        type="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))}
                                        placeholder="Enter mobile number"
                                        maxLength={10}
                                        style={{ flex: 1, padding: '14px 16px', fontSize: 15, border: 'none', outline: 'none', background: 'transparent', color: '#111827', fontFamily: 'inherit', letterSpacing: 1 }}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 20 }}>
                                <div onClick={() => setNotify(!notify)} style={{ width: 20, height: 20, borderRadius: 6, border: `2px solid ${notify ? T : '#d1d5db'}`, background: notify ? T : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .15s', flexShrink: 0 }}>
                                    {notify && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
                                </div>
                                <span style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.4 }}>Offers, restocks aur skincare tips ke liye notify karein</span>
                            </label>

                            <button
                                type="submit"
                                disabled={!phone || phone.length < 10 || loginMutation.isPending}
                                style={{ width: '100%', padding: '15px', background: (!phone || phone.length < 10) ? '#e5e7eb' : `linear-gradient(135deg,${T},#017d89)`, border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 15, color: (!phone || phone.length < 10) ? '#9ca3af' : '#fff', cursor: (!phone || phone.length < 10) ? 'not-allowed' : 'pointer', transition: 'all .2s', boxShadow: (!phone || phone.length < 10) ? 'none' : '0 4px 16px rgba(1,151,166,0.3)' }}>
                                {loginMutation.isPending ? (
                                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                        <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block' }} />
                                        OTP bhej rahe hain…
                                    </span>
                                ) : 'OTP Bhejein →'}
                            </button>

                            <div style={{ textAlign: 'center', marginTop: 18, fontSize: 12, color: '#9ca3af', lineHeight: 1.6 }}>
                                Login karke aap hamari <a href="/privacy" style={{ color: T, textDecoration: 'none', fontWeight: 600 }}>Privacy Policy</a> aur <a href="/terms" style={{ color: T, textDecoration: 'none', fontWeight: 600 }}>T&amp;Cs</a> se agree karte hain
                            </div>
                        </form>
                    </div>
                )}

                {/* ── OTP STEP ── */}
                {step === 'otp' && (
                    <div>
                        {/* Hero banner */}
                        <div style={{ background: `linear-gradient(135deg,${T},#017d89)`, padding: '32px 28px 28px', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
                            <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <div style={{ fontSize: 36, marginBottom: 10 }}>📱</div>
                                <div style={{ color: '#fff', fontWeight: 900, fontSize: 20, lineHeight: 1.2, marginBottom: 6 }}>OTP Verify Karein</div>
                                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>+91 {phone} pe 6-digit code bheja gaya</div>
                            </div>
                        </div>

                        <form onSubmit={handleOtpSubmit} style={{ padding: '32px 28px' }}>
                            {/* Back button */}
                            <button type="button" onClick={() => { setStep('phone'); setOtp('') }}
                                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', padding: '0 0 20px', fontFamily: 'inherit' }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                                Back
                            </button>

                            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
                                <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                                    <InputOTPGroup style={{ gap: 10 }}>
                                        {[0,1,2,3,4,5].map(i => (
                                            <InputOTPSlot key={i} index={i} style={{ width: 48, height: 54, fontSize: 20, fontWeight: 800, borderRadius: 14, border: '2px solid #e5e7eb' }} />
                                        ))}
                                    </InputOTPGroup>
                                </InputOTP>
                            </div>

                            <button type="submit" disabled={otp.length !== 6 || verifyOtpMutation.isPending}
                                style={{ width: '100%', padding: '15px', background: otp.length !== 6 ? '#e5e7eb' : `linear-gradient(135deg,${T},#017d89)`, border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 15, color: otp.length !== 6 ? '#9ca3af' : '#fff', cursor: otp.length !== 6 ? 'not-allowed' : 'pointer', transition: 'all .2s', boxShadow: otp.length !== 6 ? 'none' : '0 4px 16px rgba(1,151,166,0.3)', marginBottom: 16 }}>
                                {verifyOtpMutation.isPending ? (
                                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                        <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block' }} />
                                        Verify ho raha hai…
                                    </span>
                                ) : 'Verify & Login ✓'}
                            </button>

                            <div style={{ textAlign: 'center' }}>
                                <button type="button" onClick={() => loginMutation.mutate(formattedPhone, { onSuccess: () => setOtp('') })}
                                    disabled={loginMutation.isPending}
                                    style={{ fontSize: 13, color: T, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
                                    {loginMutation.isPending ? 'Resend ho raha hai…' : 'OTP nahi mila? Resend karein'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* ── PROFILE STEP (first time) ── */}
                {step === 'profile' && (
                    <div>
                        {/* Hero banner */}
                        <div style={{ background: `linear-gradient(135deg,${T},#017d89)`, padding: '32px 28px 28px', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
                            <div style={{ position: 'relative', zIndex: 1 }}>
                                <div style={{ fontSize: 36, marginBottom: 10 }}>👋</div>
                                <div style={{ color: '#fff', fontWeight: 900, fontSize: 20, lineHeight: 1.2, marginBottom: 6 }}>Welcome! Khud ko introduce karein</div>
                                <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13.5 }}>Personalized skincare experience ke liye</div>
                            </div>
                        </div>

                        <div style={{ padding: '28px 28px 32px' }}>
                            <div style={{ marginBottom: 16 }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
                                    Aapka Naam <span style={{ color: '#ef4444' }}>*</span>
                                </label>
                                <input
                                    value={userName} onChange={e => { setUserName(e.target.value); setNameErr('') }}
                                    placeholder="e.g. Priya Sharma"
                                    style={{ ...inp, borderColor: nameErr ? '#fca5a5' : '#e5e7eb' }}
                                    onFocus={e => e.target.style.borderColor = T}
                                    onBlur={e => e.target.style.borderColor = nameErr ? '#fca5a5' : '#e5e7eb'}
                                    autoFocus
                                />
                                {nameErr && <div style={{ fontSize: 12, color: '#ef4444', marginTop: 5 }}>⚠️ {nameErr}</div>}
                            </div>

                            <div style={{ marginBottom: 24 }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
                                    Email <span style={{ fontSize: 11, fontWeight: 500, textTransform: 'none', color: '#9ca3af' }}>(optional)</span>
                                </label>
                                <input
                                    type="email" value={userEmail} onChange={e => setUserEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    style={inp}
                                    onFocus={e => e.target.style.borderColor = T}
                                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                                />
                                <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 5 }}>Offers aur skincare tips email pe bhi bhejenge</div>
                            </div>

                            <button
                                onClick={handleProfileSubmit}
                                disabled={updateProfile.isPending}
                                style={{ width: '100%', padding: '15px', background: updateProfile.isPending ? '#e5e7eb' : `linear-gradient(135deg,${T},#017d89)`, border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 15, color: updateProfile.isPending ? '#9ca3af' : '#fff', cursor: updateProfile.isPending ? 'not-allowed' : 'pointer', boxShadow: updateProfile.isPending ? 'none' : '0 4px 16px rgba(1,151,166,0.3)', marginBottom: 12 }}>
                                {updateProfile.isPending ? (
                                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                                        <span style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .7s linear infinite', display: 'inline-block' }} />
                                        Saving…
                                    </span>
                                ) : "Let's Go! 🚀"}
                            </button>

                            <button onClick={() => { localStorage.setItem('rabt_name_collected','1'); onLogin({ phone, notify, user: savedUser }); handleClose() }}
                                style={{ width: '100%', padding: '12px', background: 'none', border: 'none', fontSize: 13, color: '#9ca3af', cursor: 'pointer', fontFamily: 'inherit' }}>
                                Skip karo, baad mein profile complete karein
                            </button>
                        </div>
                    </div>
                )}

                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </DialogContent>
        </Dialog>
    )
}
