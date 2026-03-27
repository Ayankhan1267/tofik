'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLogout } from '@/hooks/useAuth'
import AuthGuard from '@/components/auth/AuthGuard'
import useUserStore from '@/store/userStore'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

const NAV = [
    { id: 'orders',         href: '/profile/orders',         icon: '📦', label: 'My Orders'      },
    { id: 'order-history',  href: '/profile/order-history',  icon: '🕒', label: 'Order History'  },
    { id: 'skin-stylist',   href: '/profile/skin-stylist',   icon: '👩‍⚕️', label: 'Skin Stylist' },
    { id: 'skin-profile',   href: '/profile/skin-profile',   icon: '🔬', label: 'Skin Profile'   },
    { id: 'saved-routines', href: '/profile/saved-routines', icon: '💚', label: 'Saved Routines'  },
    { id: 'addresses',      href: '/profile/addresses',      icon: '📍', label: 'Addresses'       },
    { id: 'account',        href: '/profile/account',        icon: '👤', label: 'Account'         },
    { id: 'reminders',      href: '/profile/reminders',      icon: '🔔', label: 'Reminders'       },
]

function getInitials(name) {
    if (!name) return '?'
    return name.trim().split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
}

export default function ProfileLayout({ children }) {
    const pathname           = usePathname()
    const { mutate: logout } = useLogout()
    const { user }           = useUserStore()
    const [mounted, setMounted] = useState(false)
    useEffect(() => setMounted(true), [])

    const isActive    = (id) => pathname.includes(id)
    const fullName    = mounted ? [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'My Account' : 'My Account'
    const email       = mounted ? (user?.email || '') : ''
    const initials    = getInitials(fullName)
    const currentPage = NAV.find(n => isActive(n.id))

    return (
        <AuthGuard>
            <div style={{ minHeight: '100vh', background: '#f3f4f6' }}>

                {/* ── Mobile Top Bar ── */}
                <div className="pf-mobile-only" style={{ position: 'sticky', top: 0, zIndex: 50, background: '#fff', borderBottom: '1px solid #e5e7eb' }}>
                    {/* Header row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Link href="/" style={{ width: 34, height: 34, borderRadius: '50%', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: 17, color: '#111827', flexShrink: 0 }}>←</Link>
                            <span style={{ fontWeight: 800, fontSize: 15, color: '#111827' }}>{currentPage?.label || 'My Account'}</span>
                        </div>
                        <button onClick={() => logout()} style={{ fontSize: 11.5, fontWeight: 700, color: '#ef4444', background: '#fef2f2', border: 'none', borderRadius: 8, padding: '5px 11px', cursor: 'pointer' }}>
                            Logout
                        </button>
                    </div>

                    {/* ── Horizontal Nav Slider ── */}
                    <div style={{ overflowX: 'auto', overflowY: 'visible', WebkitOverflowScrolling: 'touch', paddingBottom: 14 }}
                         className="pf-slider-wrap">
                        <div style={{ display: 'flex', gap: 8, padding: '4px 16px 0', width: 'max-content' }}>
                            {NAV.map(item => {
                                const active = isActive(item.id)
                                return (
                                    <Link key={item.id} href={item.href}
                                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, textDecoration: 'none', width: 64 }}>
                                        <div style={{
                                            width: 52, height: 52, borderRadius: 14,
                                            background: active ? `linear-gradient(135deg,${P},${PD})` : '#f3f4f6',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontSize: 24, flexShrink: 0,
                                            boxShadow: active ? `0 4px 12px ${P}55` : 'none',
                                            border: active ? 'none' : '1.5px solid #e5e7eb',
                                        }}>
                                            {item.icon}
                                        </div>
                                        <span style={{
                                            fontSize: 10.5, fontWeight: active ? 800 : 600,
                                            color: active ? PD : '#6b7280',
                                            textAlign: 'center', lineHeight: 1.2,
                                            whiteSpace: 'nowrap',
                                        }}>
                                            {item.label}
                                        </span>
                                    </Link>
                                )
                            })}
                        </div>
                    </div>
                </div>

                {/* ── Desktop + Mobile Grid ── */}
                <div style={{ maxWidth: 1120, margin: '0 auto', padding: '24px 16px 40px', display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, alignItems: 'start' }}
                     className="pf-grid">

                    {/* ── Sidebar (desktop only) ── */}
                    <aside style={{ position: 'sticky', top: 24 }} className="pf-sidebar">
                        {/* User Card */}
                        <div style={{ background: 'linear-gradient(135deg,#071e1e,#0d3535)', borderRadius: 18, padding: '24px 20px', marginBottom: 10, color: '#fff', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(1,151,166,0.15)' }} />
                            <div style={{ position: 'absolute', bottom: -30, left: -15, width: 80, height: 80, borderRadius: '50%', background: 'rgba(1,151,166,0.1)' }} />
                            <div style={{ position: 'relative' }}>
                                <div style={{ width: 56, height: 56, borderRadius: '50%', background: `linear-gradient(135deg,${P},${PD})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 20, marginBottom: 14, border: '3px solid rgba(255,255,255,0.2)' }}>
                                    {initials}
                                </div>
                                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fullName}</div>
                                {email && <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</div>}
                                <div style={{ marginTop: 14, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(1,151,166,0.3)', border: '1px solid rgba(1,151,166,0.4)', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 700, color: '#7de8f0' }}>
                                    🌿 Rabt Member
                                </div>
                            </div>
                        </div>

                        {/* Nav */}
                        <div style={{ background: '#fff', borderRadius: 18, border: '1.5px solid #e5e7eb', overflow: 'hidden' }}>
                            {NAV.map((item, i) => {
                                const active = isActive(item.id)
                                return (
                                    <Link key={item.id} href={item.href} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px', textDecoration: 'none', background: active ? PL : 'transparent', borderLeft: active ? `3px solid ${P}` : '3px solid transparent', borderBottom: i < NAV.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                                        <span style={{ fontSize: 18, width: 28, textAlign: 'center', flexShrink: 0 }}>{item.icon}</span>
                                        <span style={{ fontSize: 13.5, fontWeight: active ? 700 : 500, color: active ? PD : '#374151', flex: 1 }}>{item.label}</span>
                                        {active && <span style={{ fontSize: 10, color: P }}>●</span>}
                                    </Link>
                                )
                            })}
                            <button onClick={() => logout()} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '13px 18px', background: 'transparent', border: 'none', borderTop: '1px solid #f3f4f6', cursor: 'pointer', textAlign: 'left' }}>
                                <span style={{ fontSize: 18, width: 28, textAlign: 'center' }}>🚪</span>
                                <span style={{ fontSize: 13.5, fontWeight: 600, color: '#ef4444' }}>Logout</span>
                            </button>
                        </div>
                    </aside>

                    {/* ── Main Content ── */}
                    <main style={{ minWidth: 0 }}>{children}</main>
                </div>

            </div>

            <style>{`
                /* hide mobile bar on desktop */
                .pf-mobile-only { display: none; }
                .pf-slider-wrap::-webkit-scrollbar { display: none; }
                .pf-slider-wrap { scrollbar-width: none; }

                @media (max-width: 768px) {
                    .pf-mobile-only { display: block; }
                    .pf-grid   { grid-template-columns: 1fr !important; padding: 12px 12px 40px !important; }
                    .pf-sidebar { display: none !important; }
                }
            `}</style>
        </AuthGuard>
    )
}
