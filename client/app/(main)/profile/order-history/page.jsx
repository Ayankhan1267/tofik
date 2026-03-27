'use client'

import { useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useGetOrderHistory } from '@/hooks/useOrders'
import { format } from 'date-fns'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

const STATUS = {
    delivered:  { label: 'Delivered',  bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
    cancelled:  { label: 'Cancelled',  bg: '#fef2f2', color: '#dc2626', dot: '#ef4444' },
    returned:   { label: 'Returned',   bg: '#f9fafb', color: '#6b7280', dot: '#9ca3af' },
    refunded:   { label: 'Refunded',   bg: '#ecfdf5', color: '#059669', dot: '#10b981' },
    shipped:    { label: 'Shipped',    bg: '#f5f3ff', color: '#6d28d9', dot: '#8b5cf6' },
    pending:    { label: 'Pending',    bg: '#fefce8', color: '#92400e', dot: '#f59e0b' },
    processing: { label: 'Processing', bg: '#fff7ed', color: '#c2410c', dot: '#f97316' },
}
const getStatus  = (s) => STATUS[s?.toLowerCase()] || STATUS.pending
const fmtPrice   = (p) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(p || 0)
const fmtDate    = (d) => { try { return format(new Date(d), 'dd MMM yyyy') } catch { return '—' } }
const getPrimaryImage = (imgs) => imgs?.length ? ((imgs.find(i => i.isPrimary) || imgs[0])?.url || null) : null

const FILTERS = ['All', 'Delivered', 'Cancelled', 'Returned', 'Refunded']

export default function OrderHistoryPage() {
    const { data, isLoading } = useGetOrderHistory()
    const [filter, setFilter] = useState('All')
    const [search, setSearch] = useState('')

    const orders = useMemo(() => {
        const raw = Array.isArray(data) ? data : (data?.data || data?.orders || [])
        return raw.filter(o => {
            const s = o.orderStatus || o.status || ''
            if (filter !== 'All' && s.toLowerCase() !== filter.toLowerCase()) return false
            if (search.trim()) {
                const q = search.toLowerCase()
                const names = (o.items || o.products || []).map(i => (i.name || i.productName || '')).join(' ').toLowerCase()
                if (!names.includes(q) && !(o._id || o.orderId || '').toLowerCase().includes(q)) return false
            }
            return true
        })
    }, [data, filter, search])

    return (
        <div style={{ paddingBottom: 24 }}>

            {/* Header */}
            <div style={{ padding: '24px 24px 0' }}>
                <div style={{ fontWeight: 900, fontSize: 22, color: '#111827', marginBottom: 4 }}>Order History</div>
                <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 20 }}>Aapke purane aur completed orders</div>

                <div style={{ position: 'relative', marginBottom: 16 }}>
                    <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>🔍</span>
                    <input value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by product name or order ID…"
                        style={{ width: '100%', padding: '11px 14px 11px 38px', borderRadius: 12, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', boxSizing: 'border-box', background: '#f9fafb', color: '#111827', fontFamily: 'inherit' }}
                        onFocus={e => e.target.style.borderColor = P} onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                    />
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {FILTERS.map(f => (
                        <button key={f} onClick={() => setFilter(f)} style={{ padding: '6px 16px', borderRadius: 20, border: `1.5px solid ${filter === f ? P : '#e5e7eb'}`, background: filter === f ? PL : '#fff', color: filter === f ? PD : '#6b7280', fontWeight: filter === f ? 700 : 500, fontSize: 12.5, cursor: 'pointer', fontFamily: 'inherit' }}>{f}</button>
                    ))}
                </div>
            </div>

            <div style={{ height: 1, background: '#f3f4f6', margin: '20px 0 0' }} />

            {isLoading && (
                <div style={{ padding: '60px 24px', textAlign: 'center' }}>
                    <div style={{ width: 32, height: 32, border: `3px solid ${PL}`, borderTopColor: P, borderRadius: '50%', animation: 'spin .7s linear infinite', margin: '0 auto 12px' }} />
                    <div style={{ fontSize: 13, color: '#9ca3af' }}>Loading…</div>
                </div>
            )}

            {!isLoading && orders.length === 0 && (
                <div style={{ padding: '64px 24px', textAlign: 'center' }}>
                    <div style={{ fontSize: 52, marginBottom: 14 }}>🕒</div>
                    <div style={{ fontWeight: 800, fontSize: 17, color: '#111827', marginBottom: 8 }}>
                        {filter !== 'All' ? `No ${filter} orders` : 'No order history yet'}
                    </div>
                    <div style={{ fontSize: 13, color: '#9ca3af', marginBottom: 24 }}>Aapke completed orders yahan dikhenge</div>
                    <Link href="/products" style={{ display: 'inline-block', background: `linear-gradient(135deg,${P},${PD})`, color: '#fff', textDecoration: 'none', borderRadius: 12, padding: '12px 28px', fontWeight: 800, fontSize: 14 }}>Shop Now</Link>
                </div>
            )}

            {!isLoading && orders.length > 0 && (
                <div style={{ padding: '12px 16px 0' }}>
                    {orders.map((order, idx) => {
                        const items     = order.items || order.products || []
                        const status    = order.orderStatus || order.status || 'pending'
                        const st        = getStatus(status)
                        const total     = order.totalAmount || order.total || order.amount || 0
                        const orderId   = order._id || order.orderId || ''
                        const dateStr   = fmtDate(order.createdAt || order.orderDate)
                        const itemCount = items.length

                        return (
                            <div key={orderId || idx} style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e5e7eb', marginBottom: 12, overflow: 'hidden' }}>
                                <div style={{ padding: '14px 16px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                                    <div>
                                        <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>
                                            {orderId ? `Order #${orderId.slice(-8).toUpperCase()}` : 'Order'}
                                        </div>
                                        <div style={{ fontSize: 12, color: '#6b7280' }}>📅 {dateStr} · {itemCount} item{itemCount !== 1 ? 's' : ''}</div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <span style={{ fontSize: 17, fontWeight: 900, color: '#111827' }}>{fmtPrice(total)}</span>
                                        <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 20, fontWeight: 700, background: st.bg, color: st.color, display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.dot, display: 'inline-block', flexShrink: 0 }} />
                                            {st.label}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ padding: '12px 16px' }}>
                                    {items.slice(0, 3).map((item, i) => {
                                        const img  = getPrimaryImage(item.images) || item.image || item.imageUrl
                                        const name = item.name || item.productName || item.title || 'Product'
                                        const qty  = item.quantity || 1
                                        const price = item.price || item.sellingPrice || 0
                                        const last  = i === Math.min(items.length, 3) - 1

                                        return (
                                            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', paddingBottom: !last ? 10 : 0, marginBottom: !last ? 10 : 0, borderBottom: !last ? '1px solid #f9fafb' : 'none' }}>
                                                <div style={{ width: 52, height: 52, borderRadius: 10, background: '#f3f4f6', overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                                                    {img
                                                        ? <Image src={img} alt={name} fill style={{ objectFit: 'cover' }} />
                                                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>🌿</div>
                                                    }
                                                </div>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
                                                    {item.variant && <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 2 }}>{item.variant}</div>}
                                                    <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>Qty: {qty}</div>
                                                </div>
                                                <div style={{ fontSize: 14, fontWeight: 800, color: '#111827', flexShrink: 0 }}>{fmtPrice(price * qty)}</div>
                                            </div>
                                        )
                                    })}
                                    {items.length > 3 && (
                                        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 6, fontWeight: 600 }}>+{items.length - 3} more item{items.length - 3 !== 1 ? 's' : ''}</div>
                                    )}
                                </div>

                                <div style={{ padding: '10px 16px 14px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                    <Link href="/profile/orders" style={{ flex: 1, minWidth: 100, padding: '9px 0', background: PL, color: PD, fontWeight: 700, fontSize: 12.5, borderRadius: 10, textDecoration: 'none', textAlign: 'center', border: `1.5px solid ${P}44` }}>
                                        View Details
                                    </Link>
                                    <Link href="/products" style={{ flex: 1, minWidth: 100, padding: '9px 0', background: `linear-gradient(135deg,${P},${PD})`, color: '#fff', fontWeight: 700, fontSize: 12.5, borderRadius: 10, textDecoration: 'none', textAlign: 'center' }}>
                                        🔁 Buy Again
                                    </Link>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
        </div>
    )
}
