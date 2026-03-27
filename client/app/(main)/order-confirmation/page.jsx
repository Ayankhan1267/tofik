'use client'
import { Suspense, useEffect, useRef } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { CheckCircle, Package, Truck, MapPin, CreditCard, Banknote, ChevronRight, ShoppingBag, Clock, Home } from 'lucide-react'
import { useGetOrder } from '@/hooks/useOrders'
import useCartStore from '@/store/cartStore'

/* ─── helpers ─── */
const card = { background: '#fff', borderRadius: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', overflow: 'hidden' }

const fmt = (n) => Number(n || 0).toLocaleString('en-IN')

function fmtDate(d) {
  if (!d) return ''
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function addDays(d, n) {
  const r = new Date(d || Date.now())
  r.setDate(r.getDate() + n)
  return r.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

/* ─── confetti ─── */
async function fireConfetti() {
  try {
    const confetti = (await import('canvas-confetti')).default
    const burst = (opts) => confetti({ particleCount: 80, spread: 70, ...opts })
    burst({ origin: { y: 0.55 } })
    setTimeout(() => burst({ angle: 60, spread: 55, origin: { x: 0, y: 0.6 } }), 300)
    setTimeout(() => burst({ angle: 120, spread: 55, origin: { x: 1, y: 0.6 } }), 500)
  } catch { }
}

/* ─── Status steps ─── */
function StatusBar({ status }) {
  const steps = [
    { key: 'confirmed', label: 'Confirmed', icon: '✅' },
    { key: 'processing', label: 'Processing', icon: '📦' },
    { key: 'shipped', label: 'Shipped', icon: '🚚' },
    { key: 'delivered', label: 'Delivered', icon: '🏠' },
  ]
  const order = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
  const cur = order.indexOf((status || '').toLowerCase())

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', gap: 0, padding: '0 4px' }}>
      {steps.map((s, i) => {
        const idx = order.indexOf(s.key)
        const done = cur >= idx
        const active = cur === idx
        return (
          <div key={s.key} style={{ display: 'flex', alignItems: 'center', flex: i < steps.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <div style={{
                width: 38, height: 38, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 17,
                background: done ? 'linear-gradient(135deg,#0197a6,#017d89)' : '#F3F4F6',
                boxShadow: active ? '0 0 0 4px rgba(1,151,166,0.2)' : 'none',
                transition: 'all 0.3s',
              }}>{s.icon}</div>
              <span style={{ fontSize: 10, fontWeight: active ? 800 : 600, color: done ? '#0197a6' : '#9CA3AF', whiteSpace: 'nowrap' }}>{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, height: 3, borderRadius: 2, background: done ? 'linear-gradient(90deg,#0197a6,#0197a6)' : '#E5E7EB', margin: '0 4px 22px', transition: 'all 0.3s' }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ════════════════════════════════════════════════════ */
function OrderConfirmationContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const orderId = searchParams.get('orderId')
  const firedRef = useRef(false)
  const clearCart = useCartStore(s => s.clearCart)

  const { data: orderResponse, isLoading, error } = useGetOrder(orderId, { enabled: !!orderId })

  useEffect(() => {
    if (orderResponse?.data && !firedRef.current) {
      firedRef.current = true
      fireConfetti()
      clearCart()
    }
  }, [orderResponse?.data])

  /* ── Loading ── */
  if (isLoading || !orderId) return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
      <div style={{ width: 48, height: 48, border: '4px solid #E5E7EB', borderTopColor: '#0197a6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      <p style={{ color: '#6B7280', fontSize: 14 }}>Loading your order…</p>
    </div>
  )

  /* ── Error ── */
  if (error || !orderResponse?.data) return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, padding: 24, textAlign: 'center' }}>
      <div style={{ fontSize: 52 }}>😕</div>
      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111827', margin: 0 }}>Order Not Found</h2>
      <p style={{ color: '#6B7280', fontSize: 14, margin: 0 }}>We couldn't find this order.</p>
      <Link href="/products" style={{ marginTop: 8, padding: '12px 28px', background: '#0197a6', color: '#fff', borderRadius: 14, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>Continue Shopping</Link>
    </div>
  )

  const order = orderResponse.data
  const isCOD = order.payment?.method === 'cod'
  const codAdvance = order.pricing?.codAdvancePaid || 0
  const codBalance = (order.pricing?.total || 0) - codAdvance
  const totalQty = order.items?.reduce((s, i) => s + i.quantity, 0) || 0
  const totalSavings = (order.pricing?.couponDiscount || 0) + (order.pricing?.prepaidDiscount || 0)

  return (
    <>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes popIn { 0%{transform:scale(0.5);opacity:0} 70%{transform:scale(1.1)} 100%{transform:scale(1);opacity:1} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .oc-page { min-height: 100vh; background: linear-gradient(180deg,#f0fdfa 0%,#F9FAFB 200px); overflow-x: hidden; }
        .oc-inner { max-width: 680px; margin: 0 auto; padding: 24px 14px 100px; width: 100%; box-sizing: border-box; }
        .oc-pop { animation: popIn 0.5s cubic-bezier(.34,1.56,.64,1) both; }
        .oc-fade { animation: fadeUp 0.4s ease both; }
        @media (min-width: 640px) { .oc-inner { padding: 40px 24px 60px; } }
      `}</style>

      <div className="oc-page">
        <div className="oc-inner">

          {/* ── Hero ── */}
          <div className="oc-pop" style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#0197a6,#017d89)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(1,151,166,0.35)' }}>
              <CheckCircle size={40} style={{ color: '#fff' }} />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 900, color: '#111827', margin: '0 0 6px', lineHeight: 1.2 }}>
              Order Confirmed! 🎉
            </h1>
            <p style={{ fontSize: 14, color: '#6B7280', margin: '0 0 12px' }}>
              Thank you{order.shippingAddress?.contactName ? `, ${order.shippingAddress.contactName.split(' ')[0]}` : ''}! We're preparing your order.
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', border: '1.5px solid #E5E7EB', borderRadius: 12, padding: '8px 16px' }}>
              <span style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Order</span>
              <span style={{ fontSize: 14, fontWeight: 800, color: '#111827', fontFamily: 'monospace' }}>#{order.orderNumber}</span>
            </div>
          </div>

          {/* ── Status Bar ── */}
          <div className="oc-fade" style={{ ...card, padding: '20px 16px 18px', marginBottom: 14, animationDelay: '0.1s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 0 3px rgba(16,185,129,0.2)' }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: '#065F46' }}>
                {order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Confirmed'}
              </span>
              <span style={{ fontSize: 12, color: '#9CA3AF', marginLeft: 'auto' }}>Est. delivery: {addDays(order.createdAt, 5)}–{addDays(order.createdAt, 7)}</span>
            </div>
            <StatusBar status={order.status || 'confirmed'} />
          </div>

          {/* ── COD info banner ── */}
          {isCOD && (
            <div className="oc-fade" style={{ background: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)', border: '1.5px solid #C4B5FD', borderRadius: 16, padding: '14px 16px', marginBottom: 14, display: 'flex', gap: 12, alignItems: 'flex-start', animationDelay: '0.15s' }}>
              <span style={{ fontSize: 22, flexShrink: 0 }}>💜</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 800, color: '#5B21B6', margin: '0 0 3px' }}>Cash on Delivery Order</p>
                {codAdvance > 0
                  ? <p style={{ fontSize: 12, color: '#7C3AED', margin: 0 }}>₹{fmt(codAdvance)} advance paid via Razorpay · ₹{fmt(codBalance)} due on delivery</p>
                  : <p style={{ fontSize: 12, color: '#7C3AED', margin: 0 }}>Pay ₹{fmt(order.pricing?.total)} when your order arrives</p>
                }
              </div>
            </div>
          )}

          {/* ── Items ── */}
          <div className="oc-fade" style={{ ...card, marginBottom: 14, animationDelay: '0.2s' }}>
            <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShoppingBag size={15} style={{ color: '#0197a6', flexShrink: 0 }} />
              <span style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>Your Items ({totalQty})</span>
            </div>
            {order.items?.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 12, padding: '12px 16px', borderBottom: idx < order.items.length - 1 ? '1px solid #F9FAFB' : 'none', alignItems: 'flex-start' }}>
                <div style={{ width: 62, height: 62, borderRadius: 14, overflow: 'hidden', background: 'linear-gradient(135deg,#F3F4F6,#E5E7EB)', flexShrink: 0, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.productSnapshot?.image
                    ? <Image src={item.productSnapshot.image} alt={item.productSnapshot.name || ''} fill sizes="62px" style={{ objectFit: 'cover' }} />
                    : <span style={{ fontSize: 26 }}>🌿</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.productSnapshot?.name || 'Product'}</p>
                  <p style={{ fontSize: 11, color: '#9CA3AF', margin: '0 0 6px' }}>
                    {item.variant?.size && `${item.variant.size} · `}Qty: {item.quantity}
                  </p>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#0197a6', background: 'rgba(1,151,166,0.08)', padding: '3px 10px', borderRadius: 8 }}>
                    ₹{fmt(item.price?.final * item.quantity)}
                  </span>
                </div>
                <span style={{ fontSize: 14, fontWeight: 800, color: '#111827', flexShrink: 0, alignSelf: 'center' }}>
                  ₹{fmt(item.price?.final * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* ── Price + Address ── */}
          <div className="oc-fade" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14, animationDelay: '0.25s' }}>
            {/* Price Summary */}
            <div style={{ ...card, padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                {isCOD
                  ? <Banknote size={15} style={{ color: '#7C3AED', flexShrink: 0 }} />
                  : <CreditCard size={15} style={{ color: '#2563EB', flexShrink: 0 }} />}
                <span style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>
                  {isCOD ? 'Cash on Delivery' : 'Paid via Razorpay'}
                </span>
                {order.payment?.razorpay?.paymentId && (
                  <span style={{ marginLeft: 'auto', fontSize: 10, color: '#9CA3AF', fontFamily: 'monospace' }}>
                    {order.payment.razorpay.paymentId.slice(-8)}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
                  <span>Subtotal ({totalQty} items)</span>
                  <span>₹{fmt(order.pricing?.subtotal)}</span>
                </div>
                {order.pricing?.couponDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontWeight: 600 }}>
                    <span>Coupon Discount</span>
                    <span>−₹{fmt(order.pricing.couponDiscount)}</span>
                  </div>
                )}
                {order.pricing?.prepaidDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2563EB', fontWeight: 600 }}>
                    <span>💳 Prepaid Discount</span>
                    <span>−₹{fmt(order.pricing.prepaidDiscount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: order.pricing?.shippingCharges === 0 ? '#059669' : '#6B7280', fontWeight: order.pricing?.shippingCharges === 0 ? 600 : 400 }}>
                  <span>Shipping</span>
                  <span>{order.pricing?.shippingCharges === 0 ? 'FREE 🚚' : `₹${fmt(order.pricing?.shippingCharges)}`}</span>
                </div>

                {totalSavings > 0 && (
                  <div style={{ background: '#ECFDF5', borderRadius: 10, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 14 }}>🎉</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#065F46' }}>You saved ₹{fmt(totalSavings)} on this order!</span>
                  </div>
                )}

                <div style={{ borderTop: '2px dashed #F3F4F6', paddingTop: 10, marginTop: 2, display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 16, color: '#111827' }}>
                  <span>Total</span>
                  <span>₹{fmt(order.pricing?.total)}</span>
                </div>
                {isCOD && codAdvance > 0 && (
                  <p style={{ fontSize: 11, color: '#7C3AED', margin: 0, fontWeight: 600 }}>
                    ₹{fmt(codAdvance)} paid now · ₹{fmt(codBalance)} due on delivery
                  </p>
                )}
                {!isCOD && (
                  <p style={{ fontSize: 11, color: '#059669', margin: 0, fontWeight: 600 }}>✓ Fully paid via Razorpay</p>
                )}
              </div>
            </div>

            {/* Shipping Address */}
            <div style={{ ...card, padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <MapPin size={15} style={{ color: '#0197a6', flexShrink: 0 }} />
                <span style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>Delivery Address</span>
              </div>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: 'rgba(1,151,166,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Home size={18} style={{ color: '#0197a6' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 800, color: '#111827', margin: '0 0 3px' }}>{order.shippingAddress?.contactName}</p>
                  <p style={{ fontSize: 13, color: '#6B7280', margin: '0 0 2px', lineHeight: 1.5 }}>
                    {order.shippingAddress?.street}
                    {order.shippingAddress?.landmark && `, Near ${order.shippingAddress.landmark}`}
                  </p>
                  <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>
                    {order.shippingAddress?.city}, {order.shippingAddress?.state} — {order.shippingAddress?.pincode}
                  </p>
                  {order.shippingAddress?.contactPhone && (
                    <p style={{ fontSize: 12, color: '#9CA3AF', margin: '4px 0 0' }}>📞 {order.shippingAddress.contactPhone}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* ── What's next ── */}
          <div className="oc-fade" style={{ ...card, padding: '16px', marginTop: 14, animationDelay: '0.3s' }}>
            <p style={{ fontSize: 13, fontWeight: 800, color: '#111827', margin: '0 0 12px' }}>What happens next?</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['📧', 'Order confirmation sent to your registered email'],
                ['📦', 'We\'ll pack and hand over to courier within 1-2 days'],
                ['🚚', `Estimated delivery: ${addDays(order.createdAt, 5)}–${addDays(order.createdAt, 7)}`],
                ['📲', 'Tracking details will be shared via SMS/WhatsApp'],
              ].map(([e, t]) => (
                <div key={t} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 16, flexShrink: 0, lineHeight: 1.4 }}>{e}</span>
                  <span style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.5 }}>{t}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Action buttons ── */}
          <div className="oc-fade" style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20, animationDelay: '0.35s' }}>
            <Link href="/profile/orders" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px 0', background: 'linear-gradient(135deg,#0197a6,#017d89)', color: '#fff', borderRadius: 16, fontWeight: 800, fontSize: 15, textDecoration: 'none', boxShadow: '0 4px 16px rgba(1,151,166,0.35)' }}>
              <Package size={17} /> Track Your Order
            </Link>
            <Link href="/products" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '13px 0', background: '#fff', color: '#374151', border: '1.5px solid #E5E7EB', borderRadius: 16, fontWeight: 700, fontSize: 14, textDecoration: 'none' }}>
              <ShoppingBag size={15} /> Continue Shopping
            </Link>
          </div>

          {/* ── Brand note ── */}
          <p style={{ textAlign: 'center', fontSize: 12, color: '#9CA3AF', marginTop: 24, lineHeight: 1.6 }}>
            🌿 Thank you for choosing <strong style={{ color: '#0197a6' }}>Rabt Naturals</strong>.<br />
            100% natural · Cruelty free · Made with love
          </p>

        </div>
      </div>
    </>
  )
}

export default function OrderConfirmationPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14 }}>
        <div style={{ width: 48, height: 48, border: '4px solid #E5E7EB', borderTopColor: '#0197a6', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <p style={{ color: '#6B7280', fontSize: 14 }}>Loading…</p>
      </div>
    }>
      <OrderConfirmationContent />
    </Suspense>
  )
}
