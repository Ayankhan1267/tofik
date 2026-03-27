'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useGetOrderHistory } from '@/hooks/useOrders'
import useUserStore from '@/store/userStore'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

const QUICK_LINKS = [
    { href: '/profile/orders',         icon: '📦', label: 'My Orders',       desc: 'Track & manage' },
    { href: '/profile/skin-stylist',   icon: '👩‍⚕️', label: 'Skin Stylist',  desc: 'Your consultations' },
    { href: '/profile/skin-profile',   icon: '🔬', label: 'Skin Profile',    desc: 'AI analysis results' },
    { href: '/profile/saved-routines', icon: '💚', label: 'My Routines',     desc: 'Personalized care' },
    { href: '/profile/addresses',      icon: '📍', label: 'Addresses',       desc: 'Delivery locations' },
    { href: '/profile/account',        icon: '👤', label: 'Account',         desc: 'Personal details' },
    { href: '/profile/order-history',  icon: '🕒', label: 'Order History',   desc: 'Past orders' },
    { href: '/profile/reminders',      icon: '🔔', label: 'Reminders',       desc: 'Routine alerts' },
]

function getInitials(name) {
    if (!name) return '?'
    return name.trim().split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

export default function ProfileDashboard() {
    const { user } = useUserStore()
    const { data, isLoading } = useGetOrderHistory()
    const [mounted, setMounted] = useState(false)
    useEffect(() => setMounted(true), [])

    const fullName  = mounted ? [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'My Account' : ''
    const email     = mounted ? (user?.email || '') : ''
    const phone     = mounted ? (user?.phoneNumber || '') : ''
    const initials  = getInitials(fullName)

    const allOrders  = Array.isArray(data) ? data : (data?.data || data?.orders || [])
    const totalOrders = allOrders.length
    const delivered   = allOrders.filter(o => (o.orderStatus || o.status || '').toLowerCase() === 'delivered').length
    const active      = allOrders.filter(o => ['pending','confirmed','processing','shipped'].includes((o.orderStatus || o.status || '').toLowerCase())).length
    const recentOrders = allOrders.slice(0, 3)

    const fmtPrice = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p || 0)
    const totalSpent = allOrders.reduce((s, o) => s + (o.totalAmount || o.total || 0), 0)

    return (
        <div style={{ paddingBottom: 24 }}>

            {/* Profile Hero Card */}
            <div style={{ background: `linear-gradient(135deg,#071e1e,#0d3535)`, padding: '28px 24px', color: '#fff', position: 'relative', overflow: 'hidden', borderRadius: '16px 16px 0 0' }}>
                <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(1,151,166,0.15)' }} />
                <div style={{ position: 'absolute', bottom: -20, left: -10, width: 80, height: 80, borderRadius: '50%', background: 'rgba(1,151,166,0.1)' }} />
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 18 }}>
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: `linear-gradient(135deg,${P},${PD})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 22, border: '3px solid rgba(255,255,255,0.2)', flexShrink: 0 }}>
                        {mounted ? initials : '?'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 900, fontSize: 20, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fullName || 'Welcome!'}</div>
                        {email && <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)', marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{email}</div>}
                        {phone && <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.5)' }}>📱 {phone}</div>}
                    </div>
                    <Link href="/profile/account" style={{ flexShrink: 0, padding: '7px 14px', background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 10, color: '#fff', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>
                        Edit
                    </Link>
                </div>

                {/* Stats row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 20 }}>
                    {[
                        ['📦', totalOrders, 'Total Orders'],
                        ['✅', delivered,   'Delivered'],
                        ['💰', fmtPrice(totalSpent), 'Total Spent'],
                    ].map(([ic, v, l]) => (
                        <div key={l} style={{ background: 'rgba(255,255,255,0.07)', borderRadius: 12, padding: '12px 10px', textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <div style={{ fontSize: 18, marginBottom: 4 }}>{ic}</div>
                            <div style={{ fontWeight: 900, fontSize: 16 }}>{isLoading ? '…' : v}</div>
                            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>{l}</div>
                        </div>
                    ))}
                </div>
            </div>

            <div style={{ padding: '20px 16px 0' }}>

                {/* Active orders alert */}
                {!isLoading && active > 0 && (
                    <Link href="/profile/orders" style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff7ed', border: '1.5px solid #fed7aa', borderRadius: 14, padding: '14px 16px', marginBottom: 16, textDecoration: 'none' }}>
                        <span style={{ fontSize: 24 }}>🚚</span>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 800, fontSize: 14, color: '#92400e' }}>{active} Active Order{active !== 1 ? 's' : ''}</div>
                            <div style={{ fontSize: 12, color: '#b45309', marginTop: 2 }}>Track karo apna order</div>
                        </div>
                        <span style={{ color: '#f97316', fontSize: 18 }}>→</span>
                    </Link>
                )}

                {/* Recent Orders */}
                {!isLoading && recentOrders.length > 0 && (
                    <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>Recent Orders</div>
                            <Link href="/profile/orders" style={{ fontSize: 13, fontWeight: 700, color: P, textDecoration: 'none' }}>View All →</Link>
                        </div>
                        {recentOrders.map((order, i) => {
                            const items  = order.items || order.products || []
                            const status = order.orderStatus || order.status || 'pending'
                            const color  = status === 'delivered' ? '#15803d' : status === 'cancelled' ? '#dc2626' : status === 'shipped' ? '#6d28d9' : '#92400e'
                            const bg     = status === 'delivered' ? '#f0fdf4' : status === 'cancelled' ? '#fef2f2' : status === 'shipped' ? '#f5f3ff' : '#fefce8'
                            const total  = order.totalAmount || order.total || 0
                            const name   = items[0]?.name || items[0]?.productName || 'Order'
                            return (
                                <Link key={i} href="/profile/orders" style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 14, padding: '14px 16px', marginBottom: 8, border: '1.5px solid #e5e7eb', textDecoration: 'none' }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: PL, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>📦</div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}{items.length > 1 ? ` +${items.length - 1} more` : ''}</div>
                                        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{fmtPrice(total)}</div>
                                    </div>
                                    <span style={{ fontSize: 11.5, padding: '4px 10px', borderRadius: 20, fontWeight: 700, background: bg, color, textTransform: 'capitalize', flexShrink: 0 }}>{status}</span>
                                </Link>
                            )
                        })}
                    </div>
                )}

                {/* Skin Analysis CTA */}
                <Link href="/skin-analysis" style={{ display: 'flex', alignItems: 'center', gap: 14, background: `linear-gradient(135deg,${P}15,${PD}10)`, borderRadius: 16, padding: '18px 20px', border: `1.5px solid ${P}33`, textDecoration: 'none', marginTop: 16 }}>
                    <span style={{ fontSize: 36, flexShrink: 0 }}>🔬</span>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 15, color: '#0b2f2f', marginBottom: 3 }}>AI Skin Analysis</div>
                        <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>Apni skin type jaano aur personalized routine paao — bilkul free</div>
                    </div>
                    <span style={{ color: P, fontSize: 20, flexShrink: 0, marginLeft: 'auto' }}>→</span>
                </Link>
            </div>

        </div>
    )
}
