'use client'

import { useState, useEffect } from 'react'
import { useGetNotificationPreferences, useUpdateNotificationPreferences } from '../../../../hooks/useAuth'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

const PREFS_CONFIG = [
    {
        key: 'skinRoutineReminders',
        emoji: '🌿',
        title: 'Skin Routine Reminders',
        desc: 'Daily WhatsApp reminders for your morning, evening & night skincare routine. Get notified after every product purchase.',
        badge: 'Most Important',
        badgeColor: '#15803d',
        badgeBg: '#f0fdf4',
    },
    {
        key: 'orderUpdates',
        emoji: '📦',
        title: 'Order Updates',
        desc: 'Get WhatsApp alerts for order confirmed, shipped, out for delivery & delivered.',
        badge: 'Recommended',
        badgeColor: '#1d4ed8',
        badgeBg: '#eff6ff',
    },
    {
        key: 'appointmentReminders',
        emoji: '📅',
        title: 'Appointment Reminders',
        desc: 'Reminders for upcoming skin consultations — 1 day before, 1 hour before, and at the exact time.',
        badge: null,
    },
    {
        key: 'productRecommendations',
        emoji: '✨',
        title: 'Product Recommendations',
        desc: 'Personalized product suggestions from your specialist based on your skin profile.',
        badge: null,
    },
    {
        key: 'cartReminders',
        emoji: '🛒',
        title: 'Cart Reminders',
        desc: 'Friendly nudge when you leave products in your cart without checking out.',
        badge: null,
    },
    {
        key: 'promotionalOffers',
        emoji: '🎁',
        title: 'Offers & Promotions',
        desc: 'Special discount codes, festive sales, and exclusive deals for Rabt members.',
        badge: null,
    },
]

const DEFAULT_PREFS = {
    skinRoutineReminders: true,
    orderUpdates: true,
    appointmentReminders: true,
    productRecommendations: false,
    cartReminders: false,
    promotionalOffers: false,
}

export default function RemindersPage() {
    const { data: prefData, isLoading } = useGetNotificationPreferences()
    const updateMutation = useUpdateNotificationPreferences()

    const [prefs, setPrefs] = useState(DEFAULT_PREFS)
    const [dirty, setDirty] = useState(false)

    useEffect(() => {
        const p = prefData?.data?.notificationPreferences
        if (p) {
            setPrefs(prev => ({ ...DEFAULT_PREFS, ...p }))
            setDirty(false)
        }
    }, [prefData])

    const toggle = (key) => {
        setPrefs(prev => ({ ...prev, [key]: !prev[key] }))
        setDirty(true)
    }

    const onSave = () => {
        updateMutation.mutate(prefs, { onSuccess: () => setDirty(false) })
    }

    if (isLoading) return (
        <div style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ width: 36, height: 36, border: `3px solid ${PL}`, borderTop: `3px solid ${P}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
            <p style={{ color: '#9ca3af', fontSize: 13 }}>Loading preferences…</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    )

    return (
        <div style={{ paddingBottom: 40 }}>

            {/* ── Hero ── */}
            <div style={{ background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, padding: '24px 18px 28px', borderRadius: '0 0 28px 28px', textAlign: 'center', color: '#fff' }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>🔔</div>
                <h2 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 900 }}>WhatsApp Notifications</h2>
                <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,.75)', lineHeight: 1.5 }}>
                    Control which updates you receive on WhatsApp.<br/>Important order & security alerts always sent.
                </p>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.18)', borderRadius: 20, padding: '5px 14px', fontSize: 12, fontWeight: 700, marginTop: 12 }}>
                    📲 Delivered via WhatsApp
                </div>
            </div>

            <div style={{ padding: '20px 16px 0' }}>

                {/* Routine Reminder Info Card */}
                <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 14, padding: '14px', marginBottom: 18, display: 'flex', gap: 10 }}>
                    <span style={{ fontSize: 22, flexShrink: 0 }}>🌿</span>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 13.5, color: '#15803d', marginBottom: 3 }}>Routine Reminder — How It Works</div>
                        <p style={{ margin: 0, fontSize: 12, color: '#166534', lineHeight: 1.6 }}>
                            Jab bhi aap koi product purchase karte hain — aapko WhatsApp pe routine start karne ka reminder milega, saath mein step-by-step guide bhi. Turn off karne ke liye neeche toggle karein.
                        </p>
                    </div>
                </div>

                {/* Preference toggles */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                    {PREFS_CONFIG.map(cfg => (
                        <div key={cfg.key}
                            style={{
                                background: '#fff', borderRadius: 16, border: `1.5px solid ${prefs[cfg.key] ? P : '#e5e7eb'}`,
                                padding: '14px 14px', display: 'flex', alignItems: 'flex-start', gap: 12,
                                transition: 'border-color .2s, box-shadow .2s',
                                boxShadow: prefs[cfg.key] ? `0 2px 10px ${P}22` : 'none'
                            }}
                        >
                            {/* Emoji */}
                            <div style={{
                                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                                background: prefs[cfg.key] ? PL : '#f3f4f6',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20
                            }}>
                                {cfg.emoji}
                            </div>

                            {/* Text */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 3 }}>
                                    <span style={{ fontWeight: 800, fontSize: 14, color: '#111827' }}>{cfg.title}</span>
                                    {cfg.badge && (
                                        <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 8, background: cfg.badgeBg, color: cfg.badgeColor }}>
                                            {cfg.badge}
                                        </span>
                                    )}
                                </div>
                                <p style={{ margin: 0, fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>{cfg.desc}</p>
                            </div>

                            {/* Toggle */}
                            <div onClick={() => toggle(cfg.key)}
                                style={{
                                    width: 48, height: 26, borderRadius: 13, flexShrink: 0, cursor: 'pointer',
                                    background: prefs[cfg.key] ? P : '#d1d5db',
                                    position: 'relative', transition: 'background .2s', marginTop: 2
                                }}
                            >
                                <div style={{
                                    position: 'absolute', top: 3, left: prefs[cfg.key] ? 25 : 3,
                                    width: 20, height: 20, borderRadius: '50%', background: '#fff',
                                    transition: 'left .2s', boxShadow: '0 1px 3px rgba(0,0,0,.2)'
                                }} />
                            </div>
                        </div>
                    ))}
                </div>

                {/* Save button */}
                {dirty && (
                    <button
                        onClick={onSave}
                        disabled={updateMutation.isPending}
                        style={{
                            width: '100%', padding: '14px', background: updateMutation.isPending ? PL : `linear-gradient(135deg, ${P}, ${PD})`,
                            border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 15,
                            color: updateMutation.isPending ? PD : '#fff', cursor: updateMutation.isPending ? 'not-allowed' : 'pointer',
                            marginBottom: 16
                        }}
                    >
                        {updateMutation.isPending ? 'Saving…' : '✓ Save Preferences'}
                    </button>
                )}

                {/* HQ Note */}
                <div style={{ background: `${PL}`, border: `1.5px solid ${P}44`, borderRadius: 13, padding: '12px 14px', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>🛡️</span>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: PD, marginBottom: 3 }}>Always Delivered</div>
                        <p style={{ margin: 0, fontSize: 12, color: PD, lineHeight: 1.5 }}>OTP messages aur important account security notifications hamesha bheje jaate hain, chahe aapne notifications off kiye hon.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
