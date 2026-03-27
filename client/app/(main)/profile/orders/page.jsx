'use client'

import { useState, useCallback, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useGetOrderHistory, useCancelOrder, useTrackOrder } from '@/hooks/useOrders'
import { toast } from 'sonner'
import { format } from 'date-fns'

// ── colour tokens ────────────────────────────────────────────
const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

// ── status config ────────────────────────────────────────────
const STATUS = {
    pending:    { label: 'Pending',         bg: '#fefce8', color: '#92400e', dot: '#f59e0b', bar: '#fbbf24' },
    confirmed:  { label: 'Confirmed',       bg: '#eff6ff', color: '#1d4ed8', dot: '#3b82f6', bar: '#60a5fa' },
    processing: { label: 'Processing',      bg: '#fff7ed', color: '#c2410c', dot: '#f97316', bar: '#fb923c' },
    shipped:    { label: 'Shipped',         bg: '#f5f3ff', color: '#6d28d9', dot: '#8b5cf6', bar: '#a78bfa' },
    delivered:  { label: 'Delivered',       bg: '#f0fdf4', color: '#15803d', dot: '#22c55e', bar: '#4ade80' },
    cancelled:  { label: 'Cancelled',       bg: '#fef2f2', color: '#dc2626', dot: '#ef4444', bar: '#fca5a5' },
    returned:   { label: 'Returned',        bg: '#f9fafb', color: '#6b7280', dot: '#9ca3af', bar: '#d1d5db' },
    refunded:   { label: 'Refunded',        bg: '#ecfdf5', color: '#059669', dot: '#10b981', bar: '#34d399' },
}

const STEPS = ['confirmed', 'processing', 'shipped', 'delivered']
const STEP_IDX = { confirmed: 0, processing: 1, shipped: 2, delivered: 3 }

const getStatus = (status, isPaid) => {
    const s = STATUS[status?.toLowerCase()] || STATUS.pending
    if (!isPaid && (status === 'pending' || status === 'processing')) {
        return { ...s, label: 'Payment Pending', bg: '#fef2f2', color: '#dc2626', dot: '#ef4444' }
    }
    return s
}

const fmtPrice = (p, cur = 'INR') =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(p)

const fmtDate = (d) => { try { return format(new Date(d), 'dd MMM yyyy') } catch { return '–' } }
const fmtDateShort = (d) => { try { return format(new Date(d), 'dd MMM') } catch { return '–' } }

const getMainImage = (order) => {
    const fi = order.items?.[0]
    if (fi?.product?.images?.length) return (fi.product.images.find(i => i.isPrimary) || fi.product.images[0])?.url
    return fi?.productSnapshot?.image || '/images/product-img.png'
}
const getProductName = (order) => {
    const fi = order.items?.[0]
    return fi?.productSnapshot?.name || fi?.product?.name || 'Product'
}
const getVariant = (order) => order.items?.[0]?.variant?.size || 'Standard'
const getTotalQty = (order) => order.items?.reduce((s, i) => s + i.quantity, 0) || 0

const normalizeTracking = (td) => {
    if (!td) return []
    if (td.tracking_data) return [{ awb: td.tracking_data.awb_code, td: td.tracking_data }]
    return Object.entries(td).map(([id, d]) => ({ awb: d?.tracking_data?.awb_code || id, td: d?.tracking_data || {} }))
}

// ── Progress stepper ─────────────────────────────────────────
function OrderProgress({ status }) {
    const idx = STEP_IDX[status?.toLowerCase()] ?? -1
    if (idx === -1 || status === 'cancelled' || status === 'returned') return null
    return (
        <div style={{ padding: '12px 0 4px' }}>
            <div style={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                {/* track line */}
                <div style={{ position: 'absolute', top: 12, left: 12, right: 12, height: 2, background: '#e5e7eb', zIndex: 0 }} />
                <div style={{ position: 'absolute', top: 12, left: 12, height: 2, background: P, zIndex: 1, width: `${Math.max(0, (idx / (STEPS.length - 1))) * (100 - 100 / STEPS.length)}%`, transition: 'width .5s', right: 'auto' }} />
                {STEPS.map((s, i) => {
                    const done = i <= idx
                    const active = i === idx
                    return (
                        <div key={s} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', zIndex: 2 }}>
                            <div style={{ width: 24, height: 24, borderRadius: '50%', background: done ? P : '#e5e7eb', border: active ? `3px solid ${P}` : '3px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .3s' }}>
                                {done && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                            </div>
                            <div style={{ fontSize: 9.5, fontWeight: done ? 700 : 500, color: done ? P : '#9ca3af', marginTop: 4, textTransform: 'capitalize', textAlign: 'center' }}>{s}</div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

// ── Status badge ─────────────────────────────────────────────
function StatusBadge({ status, isPaid }) {
    const s = getStatus(status, isPaid)
    return (
        <span style={{ background: s.bg, color: s.color, padding: '4px 11px', borderRadius: 20, fontSize: 11.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot }} />
            {s.label}
        </span>
    )
}

// ── Tracking bottom-sheet ────────────────────────────────────
function TrackingSheet({ orderId, onClose }) {
    const { data, isLoading, refetch } = useTrackOrder(orderId, { enabled: !!orderId })
    const shipments = useMemo(() => normalizeTracking(data?.data?.trackingDetails), [data])

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: 520, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 -8px 40px rgba(0,0,0,.15)' }} onClick={e => e.stopPropagation()}>
                {/* handle */}
                <div style={{ padding: '14px 20px 0', position: 'sticky', top: 0, background: '#fff', borderBottom: '1px solid #f3f4f6', paddingBottom: 14, zIndex: 10 }}>
                    <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '0 auto 14px' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: 800, fontSize: 17, color: '#111827' }}>📦 Track Order</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                            <button onClick={() => refetch()} style={{ background: PL, color: PD, border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>↻ Refresh</button>
                            <button onClick={onClose} style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 700, fontSize: 12, cursor: 'pointer', color: '#374151' }}>✕</button>
                        </div>
                    </div>
                </div>

                <div style={{ padding: '16px 20px 28px' }}>
                    {isLoading ? (
                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <div style={{ width: 36, height: 36, border: `3px solid ${PL}`, borderTop: `3px solid ${P}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                            <p style={{ color: '#9ca3af', fontSize: 13 }}>Fetching tracking info…</p>
                            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
                        </div>
                    ) : shipments.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 0' }}>
                            <div style={{ fontSize: 44, marginBottom: 12 }}>🚚</div>
                            <p style={{ fontWeight: 600, color: '#374151', marginBottom: 6 }}>Not shipped yet</p>
                            <p style={{ fontSize: 13, color: '#9ca3af' }}>Tracking info will appear once your order is dispatched.</p>
                        </div>
                    ) : (
                        shipments.map(({ awb, td }, idx) => (
                            <div key={idx} style={{ marginBottom: 20 }}>
                                <div style={{ background: PL, borderRadius: 10, padding: '10px 13px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontSize: 11, color: '#6b7280', fontWeight: 600 }}>AWB / Tracking ID</div>
                                        <div style={{ fontWeight: 800, fontSize: 14, color: PD }}>{awb || '–'}</div>
                                    </div>
                                    {td.track_url && (
                                        <a href={td.track_url} target="_blank" rel="noopener noreferrer"
                                            style={{ background: P, color: '#fff', borderRadius: 8, padding: '7px 14px', fontWeight: 700, fontSize: 12, textDecoration: 'none' }}>
                                            Track Live →
                                        </a>
                                    )}
                                </div>

                                {td.track_url && (
                                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10, padding: '11px 13px', marginBottom: 14 }}>
                                        <p style={{ fontSize: 13, color: '#15803d', fontWeight: 600, margin: '0 0 4px' }}>📍 Shipment is in transit</p>
                                        <p style={{ fontSize: 12, color: '#6b7280', margin: 0, wordBreak: 'break-all' }}>Click "Track Live" above for full details.</p>
                                    </div>
                                )}

                                {td.shipment_track?.length > 0 && (
                                    <div>
                                        {td.shipment_track.map((t, i) => (
                                            <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10, position: 'relative' }}>
                                                {i < td.shipment_track.length - 1 && <div style={{ position: 'absolute', left: 9, top: 22, width: 2, height: '100%', background: '#e5e7eb' }} />}
                                                <div style={{ width: 20, height: 20, borderRadius: '50%', background: i === 0 ? P : '#e5e7eb', flexShrink: 0, marginTop: 2, zIndex: 1 }} />
                                                <div>
                                                    <div style={{ fontWeight: 600, fontSize: 13, color: i === 0 ? '#111827' : '#6b7280' }}>{t.current_status || 'Update'}</div>
                                                    {t.updated_time_stamp && <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 1 }}>{fmtDate(t.updated_time_stamp)}</div>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {td.error && (
                                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                        <p style={{ fontSize: 13, color: '#6b7280' }}>{td.error}</p>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

// ── Cancel bottom-sheet ──────────────────────────────────────
function CancelSheet({ orderId, onClose, onConfirm, isPending }) {
    const [reason, setReason] = useState('')
    const REASONS = ['Changed my mind', 'Ordered by mistake', 'Found a better price', 'Delivery time too long', 'Other']
    const [custom, setCustom] = useState(false)
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: 520, padding: '16px 20px 32px', boxShadow: '0 -8px 40px rgba(0,0,0,.15)' }} onClick={e => e.stopPropagation()}>
                <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '0 auto 16px' }} />
                <div style={{ fontWeight: 800, fontSize: 17, color: '#111827', marginBottom: 4 }}>Cancel Order</div>
                <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 16, lineHeight: 1.5 }}>Please tell us why you want to cancel. This helps us improve.</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                    {REASONS.map(r => (
                        <button key={r} onClick={() => { setReason(r === 'Other' ? '' : r); setCustom(r === 'Other') }}
                            style={{ padding: '11px 14px', borderRadius: 10, border: `1.5px solid ${reason === r ? P : '#e5e7eb'}`, background: reason === r ? PL : '#fff', color: reason === r ? PD : '#374151', fontWeight: reason === r ? 700 : 500, fontSize: 13.5, cursor: 'pointer', textAlign: 'left', transition: 'all .15s' }}>
                            {reason === r && !custom ? '✓ ' : ''}{r}
                        </button>
                    ))}
                </div>

                {custom && (
                    <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="Describe your reason…"
                        style={{ width: '100%', padding: '11px 13px', border: `1.5px solid ${P}`, borderRadius: 10, fontSize: 13.5, resize: 'none', outline: 'none', marginBottom: 14, boxSizing: 'border-box' }} rows={3} />
                )}

                <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '13px', background: '#f3f4f6', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: '#374151', cursor: 'pointer' }}>Keep Order</button>
                    <button onClick={() => onConfirm(orderId, reason)} disabled={!reason.trim() || isPending}
                        style={{ flex: 1, padding: '13px', background: !reason.trim() || isPending ? '#fca5a5' : '#dc2626', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: '#fff', cursor: !reason.trim() || isPending ? 'not-allowed' : 'pointer' }}>
                        {isPending ? 'Cancelling…' : 'Confirm Cancel'}
                    </button>
                </div>
            </div>
        </div>
    )
}

// ── Order card ───────────────────────────────────────────────
function OrderCard({ order, onTrack, onCancel }) {
    const [expanded, setExpanded] = useState(false)
    const s = getStatus(order.status, order.isPaid)
    const mainImg = getMainImage(order)
    const name = getProductName(order)
    const variant = getVariant(order)
    const qty = getTotalQty(order)
    const itemCount = order.items?.length || 0
    const isCancellable = order.canBeCancelled && order.status !== 'cancelled'
    const isDelivered = order.status === 'delivered'
    const isCancelled = order.status === 'cancelled'

    return (
        <div style={{ background: '#fff', borderRadius: 16, border: `1.5px solid ${isDelivered ? '#bbf7d0' : isCancelled ? '#fee2e2' : '#e0f5f7'}`, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,.04)' }}>
            {/* status strip */}
            <div style={{ height: 4, background: s.bar }} />

            <div style={{ padding: '14px 15px' }}>
                {/* header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 13.5, color: '#111827' }}>#{order.orderNumber}</div>
                        <div style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 2 }}>📅 {fmtDate(order.createdAt)}</div>
                    </div>
                    <StatusBadge status={order.status} isPaid={order.isPaid} />
                </div>

                {/* product row */}
                <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                    <div style={{ width: 64, height: 64, borderRadius: 12, overflow: 'hidden', background: PL, border: `1px solid #c4f2f7`, flexShrink: 0 }}>
                        <Image src={mainImg} alt={name} width={64} height={64} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={e => { e.target.src = '/images/product-img.png' }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginBottom: 3 }}>
                            {name}{itemCount > 1 && <span style={{ color: '#9ca3af', fontWeight: 500, fontSize: 12 }}> +{itemCount - 1} more</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                            <span style={{ background: '#f3f4f6', borderRadius: 6, padding: '2px 8px', fontSize: 11.5, color: '#374151', fontWeight: 600 }}>{variant}</span>
                            <span style={{ fontSize: 12, color: '#9ca3af' }}>Qty {qty}</span>
                            {order.type === 'subscription' && <span style={{ background: '#fdf4ff', color: '#9333ea', borderRadius: 6, padding: '2px 8px', fontSize: 11, fontWeight: 700 }}>🔄 Sub</span>}
                        </div>
                        {/* price */}
                        <div style={{ marginTop: 5, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                            <span style={{ fontWeight: 800, fontSize: 16, color: '#111827' }}>{fmtPrice(order.pricing.total, order.pricing.currency)}</span>
                            {order.pricing.shippingCharges > 0
                                ? <span style={{ fontSize: 11, color: '#9ca3af' }}>+{fmtPrice(order.pricing.shippingCharges)} ship</span>
                                : <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 600 }}>Free shipping</span>}
                        </div>
                    </div>
                </div>

                {/* progress bar */}
                <OrderProgress status={order.status} />

                {/* address */}
                {order.shippingAddress && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 10px', background: '#f9fafb', borderRadius: 9, marginTop: 10, marginBottom: 4 }}>
                        <span style={{ fontSize: 14 }}>📍</span>
                        <span style={{ fontSize: 12, color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {order.shippingAddress.contactName} · {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
                        </span>
                    </div>
                )}

                {/* expanded — all items */}
                {expanded && itemCount > 1 && (
                    <div style={{ borderTop: '1px solid #f3f4f6', marginTop: 12, paddingTop: 12 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>All Items</div>
                        {order.items.map((item, i) => {
                            const img = item.product?.images?.[0]?.url || item.productSnapshot?.image || '/images/product-img.png'
                            return (
                                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center' }}>
                                    <div style={{ width: 40, height: 40, borderRadius: 8, overflow: 'hidden', background: PL, flexShrink: 0 }}>
                                        <Image src={img} alt={item.productSnapshot?.name || ''} width={40} height={40} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {item.productSnapshot?.name || item.product?.name}
                                        </div>
                                        <div style={{ fontSize: 11.5, color: '#9ca3af' }}>{item.variant?.size} · Qty {item.quantity}</div>
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: 13, color: '#111827', flexShrink: 0 }}>{fmtPrice(item.price.final)}</div>
                                </div>
                            )
                        })}

                        {/* pricing breakdown */}
                        <div style={{ background: '#f9fafb', borderRadius: 10, padding: '11px 13px', marginTop: 4 }}>
                            {[
                                ['Subtotal', order.pricing.subtotal],
                                order.pricing.couponDiscount > 0 && ['Coupon Discount', -order.pricing.couponDiscount],
                                order.pricing.subscriptionDiscount > 0 && ['Subscription Discount', -order.pricing.subscriptionDiscount],
                                order.pricing.shippingCharges > 0 ? ['Shipping', order.pricing.shippingCharges] : ['Shipping', 0, 'Free'],
                                order.pricing.taxes > 0 && ['Taxes', order.pricing.taxes],
                            ].filter(Boolean).map(([label, val, override], i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, color: val < 0 ? '#16a34a' : '#6b7280', marginBottom: 5 }}>
                                    <span>{label}</span>
                                    <span style={{ fontWeight: 600 }}>{override || fmtPrice(Math.abs(val))}</span>
                                </div>
                            ))}
                            <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 7, marginTop: 3, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 14, color: '#111827' }}>
                                <span>Total</span>
                                <span>{fmtPrice(order.pricing.total, order.pricing.currency)}</span>
                            </div>
                        </div>
                    </div>
                )}

                {/* actions */}
                <div style={{ display: 'flex', gap: 8, marginTop: 13, flexWrap: 'wrap' }}>
                    {itemCount > 1 && (
                        <button onClick={() => setExpanded(v => !v)}
                            style={{ flex: 1, minWidth: 80, padding: '9px 10px', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10, fontWeight: 600, fontSize: 12.5, color: '#374151', cursor: 'pointer' }}>
                            {expanded ? '▲ Less' : `▼ +${itemCount - 1} items`}
                        </button>
                    )}

                    <button onClick={() => onTrack(order._id)}
                        style={{ flex: 1, minWidth: 80, padding: '9px 10px', background: PL, border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12.5, color: PD, cursor: 'pointer' }}>
                        🚚 Track
                    </button>

                    {isCancellable && (
                        <button onClick={() => onCancel(order._id)}
                            style={{ flex: 1, minWidth: 80, padding: '9px 10px', background: '#fef2f2', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 12.5, color: '#dc2626', cursor: 'pointer' }}>
                            ✕ Cancel
                        </button>
                    )}

                    {isDelivered && (
                        <Link href="/products"
                            style={{ flex: 1, minWidth: 80, padding: '9px 10px', background: `linear-gradient(135deg, ${P}, ${PD})`, borderRadius: 10, fontWeight: 700, fontSize: 12.5, color: '#fff', textDecoration: 'none', textAlign: 'center' }}>
                            🔁 Reorder
                        </Link>
                    )}
                </div>
            </div>
        </div>
    )
}

// ── Skeleton ─────────────────────────────────────────────────
function CardSkeleton() {
    return (
        <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #f3f4f6', overflow: 'hidden' }}>
            <div style={{ height: 4, background: '#f3f4f6' }} />
            <div style={{ padding: 15 }}>
                {[['60%', 14], ['80%', 12], ['100%', 60], ['40%', 12]].map(([w, h], i) => (
                    <div key={i} style={{ height: h, background: '#f3f4f6', borderRadius: 8, width: w, marginBottom: 10, animation: 'shimmer 1.4s infinite' }} />
                ))}
            </div>
            <style>{`@keyframes shimmer{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
        </div>
    )
}

// ── Filter tab ────────────────────────────────────────────────
const FILTERS = [
    { id: 'all',       label: 'All' },
    { id: 'active',    label: 'Active' },
    { id: 'delivered', label: 'Delivered' },
    { id: 'cancelled', label: 'Cancelled' },
]

// ── Main page ─────────────────────────────────────────────────
export default function MyOrdersPage() {
    const [filter, setFilter]   = useState('all')
    const [trackId, setTrackId] = useState(null)
    const [cancelId, setCancelId] = useState(null)

    const { data: ordersData, isLoading, error, refetch } = useGetOrderHistory()
    const cancelMutation = useCancelOrder()

    const allOrders = ordersData?.data?.orders || []

    const filtered = useMemo(() => {
        if (filter === 'all') return allOrders
        if (filter === 'active') return allOrders.filter(o => ['pending','confirmed','processing','shipped'].includes(o.status?.toLowerCase()))
        if (filter === 'delivered') return allOrders.filter(o => o.status?.toLowerCase() === 'delivered')
        if (filter === 'cancelled') return allOrders.filter(o => ['cancelled','returned','refunded'].includes(o.status?.toLowerCase()))
        return allOrders
    }, [allOrders, filter])

    const handleConfirmCancel = useCallback(async (orderId, reason) => {
        if (!reason.trim()) { toast.error('Please provide a reason'); return }
        try {
            await cancelMutation.mutateAsync({ orderId, reason })
            setCancelId(null)
            refetch()
        } catch {}
    }, [cancelMutation, refetch])

    // counts
    const activeCount    = allOrders.filter(o => ['pending','confirmed','processing','shipped'].includes(o.status?.toLowerCase())).length
    const deliveredCount = allOrders.filter(o => o.status?.toLowerCase() === 'delivered').length

    return (
        <div style={{ paddingBottom: 32 }}>

            {/* ── Hero header ── */}
            <div style={{ background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, padding: '18px 16px 0', borderRadius: '0 0 24px 24px' }}>
                <div style={{ color: 'rgba(255,255,255,.65)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}>Your Shopping</div>
                <h1 style={{ margin: '0 0 14px', fontSize: 22, fontWeight: 900, color: '#fff' }}>My Orders</h1>

                {/* stats */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 0, flexWrap: 'wrap' }}>
                    {[
                        { emoji: '📦', label: 'Total',     val: allOrders.length },
                        { emoji: '🚀', label: 'Active',    val: activeCount },
                        { emoji: '✅', label: 'Delivered', val: deliveredCount },
                    ].map((s, i) => (
                        <div key={i} style={{ background: 'rgba(255,255,255,.18)', borderRadius: 12, padding: '8px 14px', textAlign: 'center', backdropFilter: 'blur(6px)', flex: 1, minWidth: 60 }}>
                            <div style={{ fontSize: 20, fontWeight: 900, color: '#fff' }}>{s.val}</div>
                            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.7)', marginTop: 1 }}>{s.emoji} {s.label}</div>
                        </div>
                    ))}
                </div>

                {/* filter tabs */}
                <div style={{ display: 'flex', marginTop: 14, borderTop: '1px solid rgba(255,255,255,.15)', background: 'rgba(255,255,255,.08)' }}>
                    {FILTERS.map(f => (
                        <button key={f.id} onClick={() => setFilter(f.id)}
                            style={{ flex: 1, padding: '11px 6px', background: 'transparent', border: 'none', borderBottom: filter === f.id ? '3px solid #fff' : '3px solid transparent', fontWeight: filter === f.id ? 800 : 500, fontSize: 12.5, color: filter === f.id ? '#fff' : 'rgba(255,255,255,.6)', cursor: 'pointer', transition: 'all .15s' }}>
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Content ── */}
            <div style={{ padding: '18px 16px 0' }}>

                {isLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {[1,2,3].map(i => <CardSkeleton key={i} />)}
                    </div>
                ) : error ? (
                    <div style={{ textAlign: 'center', padding: '48px 0' }}>
                        <div style={{ fontSize: 44, marginBottom: 12 }}>😕</div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 6 }}>Couldn't load orders</div>
                        <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 18 }}>Please check your connection and try again.</p>
                        <button onClick={() => refetch()} style={{ background: P, color: '#fff', border: 'none', borderRadius: 10, padding: '11px 24px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>Try Again</button>
                    </div>
                ) : filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '48px 0' }}>
                        <div style={{ fontSize: 48, marginBottom: 12 }}>🛍️</div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 6 }}>
                            {filter === 'all' ? 'No orders yet' : `No ${filter} orders`}
                        </div>
                        <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 18 }}>
                            {filter === 'all' ? "You haven't placed any orders yet. Start shopping!" : `You have no ${filter} orders at this time.`}
                        </p>
                        <Link href="/products" style={{ background: `linear-gradient(135deg, ${P}, ${PD})`, color: '#fff', borderRadius: 12, padding: '11px 26px', fontWeight: 700, fontSize: 13.5, textDecoration: 'none', display: 'inline-block' }}>
                            Shop Now →
                        </Link>
                    </div>
                ) : (
                    <>
                        <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 12 }}>
                            Showing {filtered.length} {filter !== 'all' ? filter : ''} order{filtered.length !== 1 ? 's' : ''}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {filtered.map(order => (
                                <OrderCard key={order._id} order={order} onTrack={setTrackId} onCancel={setCancelId} />
                            ))}
                        </div>
                    </>
                )}

                {/* shop CTA */}
                {!isLoading && !error && (
                    <div style={{ background: `linear-gradient(135deg, ${P}12, ${P}06)`, border: `1.5px solid ${P}30`, borderRadius: 16, padding: '16px', marginTop: 22, display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ fontSize: 32 }}>🌿</div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827', marginBottom: 3 }}>Explore more natural skincare</div>
                            <div style={{ fontSize: 12, color: '#6b7280' }}>Fresh arrivals and seasonal offers waiting for you</div>
                        </div>
                        <Link href="/products" style={{ background: `linear-gradient(135deg, ${P}, ${PD})`, color: '#fff', borderRadius: 10, padding: '9px 16px', fontWeight: 700, fontSize: 12.5, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                            Shop
                        </Link>
                    </div>
                )}
            </div>

            {/* modals */}
            {trackId  && <TrackingSheet orderId={trackId}  onClose={() => setTrackId(null)} />}
            {cancelId && <CancelSheet   orderId={cancelId} onClose={() => setCancelId(null)} onConfirm={handleConfirmCancel} isPending={cancelMutation.isPending} />}
        </div>
    )
}
