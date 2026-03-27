'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, CheckCircle, X, Tag, Loader2, Edit3, MapPin, CreditCard, Banknote, Plus, Lock, Phone, Sparkles, TrendingDown } from 'lucide-react'
import useCartStore from '@/store/cartStore'
import useUserStore from '@/store/userStore'
import usePayment from '@/hooks/usePayment'
import { useApplyCoupon, useAvailableCoupons } from '@/hooks/useCoupons'
import { useGetProfile } from '@/hooks/useAuth'
import { LoginModal } from '@/components/auth'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api'

const card = { background: '#fff', borderRadius: 16, boxShadow: '0 1px 6px rgba(0,0,0,0.08)', overflow: 'hidden' }

/* ─── Steps indicator ─── */
function Steps({ step }) {
  const steps = ['Cart', 'Address', 'Payment']
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', marginBottom: 24 }}>
      {steps.map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 800, flexShrink: 0,
              background: i <= step ? '#0197a6' : '#E5E7EB',
              color: i <= step ? '#fff' : '#9CA3AF',
              boxShadow: i === step ? '0 0 0 4px rgba(1,151,166,0.2)' : 'none',
            }}>
              {i < step ? <CheckCircle size={15} /> : i + 1}
            </div>
            <span style={{ fontSize: 10, fontWeight: i === step ? 700 : 500, color: i <= step ? '#0197a6' : '#9CA3AF', whiteSpace: 'nowrap' }}>{s}</span>
          </div>
          {i < 2 && <div style={{ width: 44, height: 2, background: i < step ? '#0197a6' : '#E5E7EB', margin: '0 4px 18px', flexShrink: 0 }} />}
        </div>
      ))}
    </div>
  )
}

/* ─── Address Form ─── */
function AddressForm({ initial, onSave, onCancel }) {
  const [f, setF] = useState(initial || { street: '', city: '', state: '', pincode: '', type: 'home', landmark: '' })
  const [loading, setLoading] = useState(false)
  const set = (k, v) => setF(p => ({ ...p, [k]: v }))

  const lookupPin = async (pin) => {
    if (pin.length !== 6) return
    setLoading(true)
    try {
      const r = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
      const d = await r.json()
      if (d[0]?.Status === 'Success') { set('city', d[0].PostOffice[0].District); set('state', d[0].PostOffice[0].State) }
    } catch { } finally { setLoading(false) }
  }

  const inp = { width: '100%', border: '1.5px solid #E5E7EB', borderRadius: 10, padding: '11px 13px', fontSize: 14, outline: 'none', background: '#fff', boxSizing: 'border-box', display: 'block' }
  const lbl = t => <p style={{ fontSize: 11, fontWeight: 700, color: '#6B7280', margin: '0 0 5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{t}</p>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        {lbl('Address Type')}
        <div style={{ display: 'flex', gap: 8 }}>
          {[['home', '🏠'], ['work', '💼'], ['other', '📍']].map(([t, e]) => (
            <button key={t} onClick={() => set('type', t)} style={{
              flex: 1, padding: '8px 4px', border: `2px solid ${f.type === t ? '#0197a6' : '#E5E7EB'}`,
              borderRadius: 10, background: f.type === t ? 'rgba(1,151,166,0.06)' : '#fff',
              color: f.type === t ? '#0197a6' : '#6B7280', fontSize: 12, fontWeight: 700, cursor: 'pointer', textTransform: 'capitalize'
            }}>{e} {t}</button>
          ))}
        </div>
      </div>
      <div>{lbl('Full Address *')}<input value={f.street} onChange={e => set('street', e.target.value)} placeholder="House no, Street, Area" style={inp} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>{lbl('Pincode *')}
          <div style={{ position: 'relative' }}>
            <input value={f.pincode} onChange={e => { set('pincode', e.target.value); lookupPin(e.target.value) }} placeholder="6-digit" maxLength={6} style={inp} />
            {loading && <Loader2 size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: '#0197a6', animation: 'spin 1s linear infinite' }} />}
          </div>
        </div>
        <div>{lbl('City *')}<input value={f.city} onChange={e => set('city', e.target.value)} placeholder="City" style={inp} /></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <div>{lbl('State *')}<input value={f.state} onChange={e => set('state', e.target.value)} placeholder="State" style={inp} /></div>
        <div>{lbl('Landmark')}<input value={f.landmark} onChange={e => set('landmark', e.target.value)} placeholder="Near mall..." style={inp} /></div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {onCancel && <button onClick={onCancel} style={{ flex: 1, padding: '12px 0', border: '1.5px solid #E5E7EB', borderRadius: 12, background: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', color: '#6B7280' }}>Cancel</button>}
        <button onClick={() => { if (!f.street || !f.city || !f.pincode || !f.state) { toast.error('Fill all required fields'); return } onSave(f) }}
          style={{ flex: 2, padding: '12px 0', border: 'none', borderRadius: 12, background: '#0197a6', color: '#fff', fontSize: 14, fontWeight: 800, cursor: 'pointer' }}>
          Use This Address →
        </button>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════ */
export default function CheckoutPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useUserStore()
  const { items, totalPrice, updateQuantity, removeFromCart, appliedCoupon, couponDiscount, applyCoupon, removeCoupon, paymentMethod, setPaymentMethod, getFinalTotal, setActiveOffers } = useCartStore()
  const { processPayment, isProcessing } = usePayment()
  const applyCouponMutation = useApplyCoupon()
  const { data: availableCoupons } = useAvailableCoupons(user?._id, { enabled: isAuthenticated })
  const { data: profileData, isLoading: profileLoading } = useGetProfile()

  const freshUser = profileData?.data || user
  const addresses = freshUser?.addresses || []

  const [step, setStep] = useState(0)
  const [selectedAddr, setSelectedAddr] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [showCoupons, setShowCoupons] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [tempAddr, setTempAddr] = useState(null)
  const [offers, setOffers] = useState([])

  useEffect(() => {
    apiClient.get('/offers/active').then(r => { const list = r?.data || []; setOffers(list); setActiveOffers(list) }).catch(() => { })
  }, [])

  useEffect(() => {
    if (addresses.length && !selectedAddr) setSelectedAddr(addresses.find(a => a.isDefault) || addresses[0])
  }, [addresses])

  useEffect(() => { if (!items.length) router.push('/products') }, [items])
  if (!items.length) return null

  const totals = getFinalTotal()
  const { afterCoupon, prepaidSaving, shipping, codFee } = totals
  const totalQty = items.reduce((s, i) => s + i.quantity, 0)
  const codAdvance = codFee || 59

  const prepaidOffer = offers.find(o => o.type === 'prepaid_discount' && o.isActive)
  const freeGiftOffer = offers.find(o => o.type === 'free_gift' && o.isActive)
  const freeGiftUnlocked = freeGiftOffer && totalPrice >= (freeGiftOffer.minOrderAmount || 0)
  const bxgyOffer = offers.find(o => o.type === 'buy_x_get_y' && o.isActive)
  const bxgyApplied = bxgyOffer && totalQty >= bxgyOffer.buyQty

  const prepaidLabel = prepaidOffer?.label || (prepaidOffer ? `Extra ${prepaidOffer.discountValue}${prepaidOffer.discountType === 'percent' ? '%' : '₹'} OFF on Prepaid` : '')
  const prepaidPct = prepaidOffer?.discountType === 'percent' ? prepaidOffer.discountValue : null

  const codTotal = afterCoupon + shipping + codAdvance
  const prepaidTotal = afterCoupon - prepaidSaving + shipping
  const displayTotal = paymentMethod === 'cod' ? codTotal : prepaidTotal
  const payNow = paymentMethod === 'cod' ? codAdvance : prepaidTotal

  // Total savings for prepaid
  const totalPrepaidSavings = couponDiscount + prepaidSaving + (shipping === 0 ? 50 : 0)
  const totalCodSavings = couponDiscount + (shipping === 0 ? 50 : 0)

  const handleCoupon = async (code) => {
    const c = (code || couponInput).trim().toUpperCase()
    if (!c) return
    setCouponError('')
    try {
      const result = await applyCouponMutation.mutateAsync({ code: c, orderAmount: totalPrice })
      applyCoupon(result.data, result.data?.displayDiscount)
      setCouponInput(''); setShowCoupons(false)
      toast.success('Coupon applied!')
    } catch (err) { setCouponError(err?.response?.data?.message || err?.message || 'Invalid coupon') }
  }

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) { setShowLogin(true); return }
    const addr = selectedAddr || tempAddr
    if (!addr) { toast.error('Please select a delivery address'); setStep(1); return }
    await processPayment({
      items, type: 'one_time',
      shippingAddress: {
        street: addr.street, city: addr.city, state: addr.state, pincode: addr.pincode, country: 'India',
        name: `${freshUser?.firstName || ''} ${freshUser?.lastName || ''}`.trim() || 'Customer',
        phone: freshUser?.phoneNumber, landmark: addr.landmark || '',
        ...(addr._id ? { useExisting: true, addressId: addr._id } : {})
      },
      couponCode: appliedCoupon?.code,
      paymentMethod,
    })
  }

  const goTo = (s) => {
    if (s >= 1 && !isAuthenticated) { setShowLogin(true); return }
    setStep(s); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /* ── Price rows ── */
  const PriceSummary = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}><span>Subtotal ({totalQty} items)</span><span>₹{totalPrice.toLocaleString()}</span></div>
      {couponDiscount > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontWeight: 600 }}><span>Coupon ({appliedCoupon?.code})</span><span>−₹{couponDiscount}</span></div>}
      {paymentMethod === 'razorpay' && prepaidSaving > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#2563EB', fontWeight: 600 }}><span>💳 {prepaidLabel || 'Prepaid Discount'}</span><span>−₹{prepaidSaving}</span></div>}
      <div style={{ display: 'flex', justifyContent: 'space-between', color: shipping === 0 ? '#059669' : '#6B7280', fontWeight: shipping === 0 ? 600 : 400 }}><span>Shipping</span><span>{shipping === 0 ? 'FREE 🚚' : `₹${shipping}`}</span></div>
      {paymentMethod === 'cod' && <div style={{ display: 'flex', justifyContent: 'space-between', color: '#7C3AED' }}><span>COD Advance</span><span>₹{codAdvance}</span></div>}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 16, color: '#111827', borderTop: '2px dashed #F3F4F6', paddingTop: 10, marginTop: 2 }}>
        <span>Total</span><span>₹{displayTotal.toLocaleString()}</span>
      </div>
      {paymentMethod === 'cod' && <p style={{ fontSize: 11, color: '#7C3AED', margin: 0, fontWeight: 600 }}>₹{codAdvance} via Razorpay · ₹{codTotal - codAdvance} on delivery</p>}
    </div>
  )

  /* ══ STEP 0: Cart Review ══ */
  const ReviewStep = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* Active Offer Banners */}
      {(bxgyOffer || freeGiftUnlocked || prepaidOffer) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {bxgyOffer && bxgyApplied && (
            <div style={{ background: 'linear-gradient(135deg,#D1FAE5,#A7F3D0)', borderRadius: 12, padding: '11px 14px', border: '1px solid #6EE7B7', display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>🛍️</span>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#065F46', margin: 0, flex: 1, minWidth: 0 }}>
                {bxgyOffer.name} Applied! · Get {bxgyOffer.getQty} FREE
              </p>
              <CheckCircle size={15} style={{ color: '#059669', flexShrink: 0 }} />
            </div>
          )}
          {freeGiftUnlocked && (
            <div style={{ background: 'linear-gradient(135deg,#FEF3C7,#FDE68A)', borderRadius: 12, padding: '11px 14px', border: '1px solid #FCD34D', display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>🎁</span>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#92400E', margin: 0, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                Free gift! · {freeGiftOffer.giftName || 'Surprise'} worth ₹{freeGiftOffer.giftValue || 199}
              </p>
              <CheckCircle size={15} style={{ color: '#D97706', flexShrink: 0 }} />
            </div>
          )}
          {prepaidOffer && (
            <div style={{ background: 'linear-gradient(135deg,#0197a6,#017d89)', borderRadius: 12, padding: '11px 14px', display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden', position: 'relative' }}>
              <span style={{ fontSize: 18, flexShrink: 0, position: 'relative', zIndex: 1 }}>💳</span>
              <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
                <p style={{ fontSize: 12, fontWeight: 800, color: '#fff', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {prepaidLabel || `Extra ${prepaidOffer.discountValue}% off on prepaid`}
                </p>
              </div>
              <span style={{ background: '#FCD34D', color: '#92400E', fontSize: 11, fontWeight: 900, padding: '3px 8px', borderRadius: 16, flexShrink: 0, whiteSpace: 'nowrap', position: 'relative', zIndex: 1 }}>
                {prepaidOffer.discountValue}{prepaidOffer.discountType === 'percent' ? '%' : '₹'} OFF
              </span>
            </div>
          )}
        </div>
      )}

      {/* Items */}
      <div style={card}>
        <div style={{ padding: '12px 14px 10px', borderBottom: '1px solid #F3F4F6' }}>
          <p style={{ fontSize: 14, fontWeight: 800, color: '#111827', margin: 0 }}>Your Items ({totalQty})</p>
        </div>
        {items.map((item, idx) => (
          <div key={idx} className="rv-item" style={{ borderBottom: idx < items.length - 1 ? '1px solid #F9FAFB' : 'none' }}>
            <div className="rv-img">
              {item.image ? <Image src={item.image} alt={item.name} fill sizes="56px" style={{ objectFit: 'cover' }} /> : <span style={{ fontSize: 20 }}>🌿</span>}
            </div>
            <div className="rv-content">
              <p className="rv-name">{item.name}</p>
              {item.selectedSize && <p className="rv-size">{item.selectedSize}</p>}
              <div className="rv-bottom">
                <div className="rv-qty">
                  <button onClick={() => updateQuantity(item.id, item.selectedSize, item.variantId, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.selectedSize, item.variantId, item.quantity + 1)}>+</button>
                </div>
                <div className="rv-price-grp">
                  <span className="rv-price">₹{(item.price * item.quantity).toLocaleString()}</span>
                  <button onClick={() => removeFromCart(item.id, item.selectedSize, item.variantId)} className="rv-del">
                    <X size={12} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Coupon */}
      <div style={{ ...card, padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <Tag size={15} style={{ color: '#0197a6', flexShrink: 0 }} />
          <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Coupon / Promo Code</span>
        </div>
        {appliedCoupon ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 12, padding: '11px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle size={15} style={{ color: '#059669', flexShrink: 0 }} />
              <div>
                <span style={{ fontSize: 13, fontWeight: 800, color: '#065F46', fontFamily: 'monospace' }}>{appliedCoupon.code}</span>
                <p style={{ fontSize: 12, color: '#059669', margin: '2px 0 0' }}>Saving ₹{couponDiscount} 🎉</p>
              </div>
            </div>
            <button onClick={removeCoupon} style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 4 }}><X size={14} style={{ color: '#6B7280' }} /></button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={couponInput} onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponError('') }} onKeyDown={e => e.key === 'Enter' && handleCoupon()}
                placeholder="Enter coupon code" style={{ flex: 1, minWidth: 0, border: '1.5px solid #E5E7EB', borderRadius: 10, padding: '10px 12px', fontSize: 13, fontFamily: 'monospace', outline: 'none', letterSpacing: '0.04em', boxSizing: 'border-box' }} />
              <button onClick={() => handleCoupon()} disabled={!couponInput || applyCouponMutation.isPending}
                style={{ padding: '0 14px', background: '#0197a6', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', opacity: !couponInput ? 0.5 : 1, flexShrink: 0 }}>
                {applyCouponMutation.isPending ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : 'Apply'}
              </button>
            </div>
            {couponError && <p style={{ fontSize: 12, color: '#EF4444', margin: '6px 0 0' }}>{couponError}</p>}
            {availableCoupons?.length > 0 && (
              <div>
                <button onClick={() => setShowCoupons(v => !v)} style={{ fontSize: 12, color: '#0197a6', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', padding: '8px 0 0', display: 'block' }}>
                  🎫 {showCoupons ? 'Hide' : `View ${availableCoupons.length}`} available offer{availableCoupons.length > 1 ? 's' : ''}
                </button>
                {showCoupons && (
                  <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {availableCoupons.map(c => (
                      <button key={c._id} onClick={() => handleCoupon(c.code)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 12px', background: '#F9FAFB', border: '1.5px solid #E5E7EB', borderRadius: 10, cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                        <div style={{ minWidth: 0 }}>
                          <span style={{ fontSize: 12, fontWeight: 800, color: '#0197a6', fontFamily: 'monospace' }}>{c.code}</span>
                          <p style={{ fontSize: 11, color: '#6B7280', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.description || `Save ${c.discountType === 'percentage' ? c.discount + '%' : '₹' + c.discount}`}</p>
                        </div>
                        <span style={{ fontSize: 11, fontWeight: 800, color: '#059669', background: '#ECFDF5', padding: '3px 8px', borderRadius: 6, flexShrink: 0, whiteSpace: 'nowrap' }}>{c.discountType === 'percentage' ? `${c.discount}% OFF` : `₹${c.discount} OFF`}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <button onClick={() => goTo(1)} style={{ width: '100%', padding: 15, background: 'linear-gradient(135deg,#0197a6,#017d89)', color: '#fff', border: 'none', borderRadius: 16, fontWeight: 800, fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 16px rgba(1,151,166,0.35)' }}>
        Continue to Address <ChevronRight size={18} style={{ flexShrink: 0 }} />
      </button>
    </div>
  )

  /* ══ STEP 1: Address ══ */
  const AddressStep = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ ...card, padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <MapPin size={17} style={{ color: '#0197a6', flexShrink: 0 }} />
          <p style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: 0 }}>Delivery Address</p>
        </div>

        {!isAuthenticated ? (
          <div style={{ textAlign: 'center', padding: '24px 0' }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'linear-gradient(135deg,rgba(1,151,166,0.1),rgba(1,151,166,0.05))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
              <Phone size={26} style={{ color: '#0197a6' }} />
            </div>
            <p style={{ fontSize: 16, fontWeight: 800, color: '#111827', margin: '0 0 6px' }}>Login to continue</p>
            <p style={{ fontSize: 13, color: '#6B7280', margin: '0 0 6px' }}>Your saved addresses will load automatically</p>
            <p style={{ fontSize: 12, color: '#9CA3AF', margin: '0 0 20px' }}>Just like GoKwik — instant checkout 🚀</p>
            <button onClick={() => setShowLogin(true)} style={{ padding: '13px 32px', background: 'linear-gradient(135deg,#0197a6,#017d89)', color: '#fff', border: 'none', borderRadius: 14, fontWeight: 700, fontSize: 15, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(1,151,166,0.35)' }}>
              <Phone size={16} /> Login / Signup
            </button>
          </div>
        ) : profileLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '28px 0', gap: 12 }}>
            <Loader2 size={28} style={{ color: '#0197a6', animation: 'spin 1s linear infinite' }} />
            <p style={{ fontSize: 13, color: '#6B7280', margin: 0 }}>Loading your saved addresses...</p>
          </div>
        ) : (
          <div>
            {/* Saved addresses */}
            {addresses.length > 0 && !showAddForm && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  📍 Saved Addresses ({addresses.length})
                </p>
                {addresses.map(a => (
                  <div key={a._id} onClick={() => setSelectedAddr(a)} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                    padding: '14px 16px',
                    border: `2px solid ${selectedAddr?._id === a._id ? '#0197a6' : '#E5E7EB'}`,
                    borderRadius: 16, cursor: 'pointer',
                    background: selectedAddr?._id === a._id ? 'rgba(1,151,166,0.04)' : '#fff',
                    transition: 'all 0.15s',
                    boxShadow: selectedAddr?._id === a._id ? '0 2px 12px rgba(1,151,166,0.12)' : 'none'
                  }}>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${selectedAddr?._id === a._id ? '#0197a6' : '#D1D5DB'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                      {selectedAddr?._id === a._id && <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#0197a6' }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: '#111827', textTransform: 'capitalize' }}>
                          {a.type === 'home' ? '🏠' : a.type === 'work' ? '💼' : '📍'} {a.type || 'Home'}
                        </span>
                        {a.isDefault && (
                          <span style={{ fontSize: 10, fontWeight: 700, background: 'rgba(1,151,166,0.1)', color: '#0197a6', padding: '2px 8px', borderRadius: 6 }}>Default</span>
                        )}
                        {selectedAddr?._id === a._id && (
                          <span style={{ fontSize: 10, fontWeight: 700, background: '#ECFDF5', color: '#059669', padding: '2px 8px', borderRadius: 6, marginLeft: 'auto' }}>Selected ✓</span>
                        )}
                      </div>
                      <p style={{ fontSize: 12, color: '#6B7280', margin: 0, lineHeight: 1.5, wordBreak: 'break-word' }}>{a.street}, {a.city}, {a.state} — {a.pincode}</p>
                      {a.landmark && <p style={{ fontSize: 11, color: '#9CA3AF', margin: '3px 0 0' }}>Near: {a.landmark}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showAddForm ? (
              <div style={{ marginTop: addresses.length > 0 ? 14 : 0 }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 14px' }}>➕ Add New Address</p>
                <AddressForm onSave={a => { setTempAddr(a); setSelectedAddr(null); setShowAddForm(false) }} onCancel={addresses.length > 0 ? () => setShowAddForm(false) : undefined} />
              </div>
            ) : (
              <button onClick={() => setShowAddForm(true)} style={{ width: '100%', padding: '12px 0', border: '2px dashed rgba(1,151,166,0.3)', borderRadius: 14, color: '#0197a6', fontSize: 13, fontWeight: 700, cursor: 'pointer', background: 'rgba(1,151,166,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, boxSizing: 'border-box' }}>
                <Plus size={15} /> Add New Address
              </button>
            )}

            {tempAddr && !showAddForm && (
              <div style={{ marginTop: 10, padding: '14px 16px', border: '2px solid #0197a6', borderRadius: 16, background: 'rgba(1,151,166,0.04)', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid #0197a6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#0197a6' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: '0 0 2px' }}>New Address</p>
                  <p style={{ fontSize: 12, color: '#6B7280', margin: 0, wordBreak: 'break-word' }}>{tempAddr.street}, {tempAddr.city}, {tempAddr.state} — {tempAddr.pincode}</p>
                </div>
                <button onClick={() => setShowAddForm(true)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#0197a6', padding: 4, flexShrink: 0 }}>
                  <Edit3 size={14} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {(selectedAddr || tempAddr) && (
        <button onClick={() => goTo(2)} style={{ width: '100%', padding: 15, background: 'linear-gradient(135deg,#0197a6,#017d89)', color: '#fff', border: 'none', borderRadius: 16, fontWeight: 800, fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 16px rgba(1,151,166,0.35)' }}>
          Continue to Payment <ChevronRight size={18} style={{ flexShrink: 0 }} />
        </button>
      )}
    </div>
  )

  /* ══ STEP 2: Payment ══ */
  const PaymentStep = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

      {/* ── PREPAID: Online Payment Card ── */}
      <button onClick={() => setPaymentMethod('razorpay')} style={{
        display: 'block', padding: 0,
        border: `2.5px solid ${paymentMethod === 'razorpay' ? '#0197a6' : '#E5E7EB'}`,
        borderRadius: 20, background: '#fff',
        cursor: 'pointer', textAlign: 'left', transition: 'all 0.18s', width: '100%', boxSizing: 'border-box',
        boxShadow: paymentMethod === 'razorpay' ? '0 6px 28px rgba(1,151,166,0.22)' : '0 1px 4px rgba(0,0,0,0.06)',
        overflow: 'hidden', position: 'relative'
      }}>
        {/* Recommended header bar */}
        <div style={{
          background: prepaidOffer
            ? 'linear-gradient(135deg,#0197a6,#017d89)'
            : 'linear-gradient(135deg,#374151,#1F2937)',
          padding: '9px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={12} style={{ color: '#FCD34D' }} />
            <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', letterSpacing: '0.07em' }}>
              RECOMMENDED · BEST VALUE
            </span>
          </div>
          {prepaidOffer && (
            <span style={{
              background: '#FCD34D', color: '#92400E',
              fontSize: 11, fontWeight: 900, padding: '3px 10px', borderRadius: 20,
              letterSpacing: '0.03em', whiteSpace: 'nowrap'
            }}>
              {prepaidOffer.discountValue}{prepaidOffer.discountType === 'percent' ? '%' : '₹'} EXTRA OFF
            </span>
          )}
        </div>

        <div style={{ padding: '16px 16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            {/* Icon */}
            <div style={{
              width: 50, height: 50, borderRadius: 16, flexShrink: 0,
              background: paymentMethod === 'razorpay'
                ? 'linear-gradient(135deg,#0197a6,#017d89)'
                : 'linear-gradient(135deg,#EFF6FF,#DBEAFE)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: paymentMethod === 'razorpay' ? '0 4px 12px rgba(1,151,166,0.35)' : 'none',
              transition: 'all 0.18s'
            }}>
              <CreditCard size={24} style={{ color: paymentMethod === 'razorpay' ? '#fff' : '#2563EB' }} />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Title + check */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
                <span style={{ fontSize: 16, fontWeight: 900, color: '#111827' }}>Pay Online</span>
                {paymentMethod === 'razorpay'
                  ? <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#0197a6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle size={14} style={{ color: '#fff' }} />
                    </div>
                  : <div style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid #D1D5DB', flexShrink: 0 }} />
                }
              </div>

              {/* Payment method chips */}
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 12 }}>
                {['UPI', 'Cards', 'Net Banking', 'Wallets'].map(m => (
                  <span key={m} style={{
                    fontSize: 10, fontWeight: 700, color: '#6B7280',
                    background: '#F3F4F6', border: '1px solid #E5E7EB',
                    padding: '3px 8px', borderRadius: 6
                  }}>{m}</span>
                ))}
              </div>

              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: prepaidSaving > 0 ? 12 : 0, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 28, fontWeight: 900, color: '#0197a6', lineHeight: 1 }}>
                  ₹{prepaidTotal.toLocaleString()}
                </span>
                {prepaidSaving > 0 && (
                  <span style={{ fontSize: 15, color: '#9CA3AF', textDecoration: 'line-through', fontWeight: 500 }}>
                    ₹{(afterCoupon + shipping).toLocaleString()}
                  </span>
                )}
                {prepaidSaving > 0 && prepaidPct && (
                  <span style={{
                    fontSize: 12, fontWeight: 800, color: '#059669',
                    background: '#ECFDF5', border: '1.5px solid #A7F3D0',
                    padding: '3px 10px', borderRadius: 20
                  }}>
                    {prepaidPct}% OFF
                  </span>
                )}
              </div>

              {/* Savings breakdown box */}
              {prepaidSaving > 0 && (
                <div style={{
                  background: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)',
                  border: '1.5px solid #A7F3D0',
                  borderRadius: 12, padding: '10px 14px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: totalPrepaidSavings > prepaidSaving ? 6 : 0 }}>
                    <TrendingDown size={15} style={{ color: '#059669', flexShrink: 0 }} />
                    <p style={{ fontSize: 13, fontWeight: 800, color: '#065F46', margin: 0 }}>
                      Save ₹{prepaidSaving} with prepaid{prepaidPct ? ` (${prepaidPct}% off)` : ''} 🎉
                    </p>
                  </div>
                  {totalPrepaidSavings > prepaidSaving && (
                    <div style={{ paddingLeft: 23, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {couponDiscount > 0 && (
                        <p style={{ fontSize: 11, color: '#059669', margin: 0, fontWeight: 600 }}>
                          + ₹{couponDiscount} coupon savings
                        </p>
                      )}
                      {shipping === 0 && (
                        <p style={{ fontSize: 11, color: '#059669', margin: 0, fontWeight: 600 }}>
                          + Free shipping (save ₹50)
                        </p>
                      )}
                      <p style={{ fontSize: 12, color: '#047857', margin: '2px 0 0', fontWeight: 800 }}>
                        Total savings: ₹{totalPrepaidSavings} on this order
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Free gift */}
              {freeGiftUnlocked && (
                <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6, background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '7px 12px' }}>
                  <span style={{ fontSize: 14 }}>🎁</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#92400E' }}>
                    Free gift included — {freeGiftOffer?.giftName || 'Surprise'} worth ₹{freeGiftOffer?.giftValue || 199}!
                  </span>
                </div>
              )}

              {/* Perks row */}
              <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
                {[['⚡', 'Instant'], ['🔒', 'Secure'], ['✅', 'No Extra Charges']].map(([e, l]) => (
                  <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontSize: 11 }}>{e}</span>
                    <span style={{ fontSize: 11, color: '#6B7280', fontWeight: 600 }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </button>

      {/* ── COD Card ── */}
      <button onClick={() => setPaymentMethod('cod')} style={{
        display: 'block', padding: 0,
        border: `2px solid ${paymentMethod === 'cod' ? '#7C3AED' : '#E5E7EB'}`,
        borderRadius: 20, background: '#fff',
        cursor: 'pointer', textAlign: 'left', transition: 'all 0.18s', width: '100%', boxSizing: 'border-box',
        boxShadow: paymentMethod === 'cod' ? '0 4px 20px rgba(124,58,237,0.18)' : '0 1px 4px rgba(0,0,0,0.06)',
        overflow: 'hidden'
      }}>
        <div style={{ padding: '16px 16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div style={{
            width: 50, height: 50, borderRadius: 16, flexShrink: 0,
            background: paymentMethod === 'cod'
              ? 'linear-gradient(135deg,#7C3AED,#6D28D9)'
              : 'linear-gradient(135deg,#F5F3FF,#EDE9FE)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: paymentMethod === 'cod' ? '0 4px 12px rgba(124,58,237,0.35)' : 'none',
            transition: 'all 0.18s'
          }}>
            <Banknote size={24} style={{ color: paymentMethod === 'cod' ? '#fff' : '#7C3AED' }} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 16, fontWeight: 900, color: '#111827' }}>Cash on Delivery</span>
              {paymentMethod === 'cod'
                ? <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#7C3AED', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <CheckCircle size={14} style={{ color: '#fff' }} />
                  </div>
                : <div style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid #D1D5DB', flexShrink: 0 }} />
              }
            </div>

            {/* Advance amount highlight */}
            <div style={{
              background: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)',
              border: '1.5px solid #DDD6FE', borderRadius: 12,
              padding: '10px 14px', marginBottom: 10
            }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                <span style={{ fontSize: 22, fontWeight: 900, color: '#7C3AED' }}>₹{codAdvance}</span>
                <span style={{ fontSize: 12, color: '#8B5CF6', fontWeight: 600 }}>advance via Razorpay</span>
              </div>
              <p style={{ fontSize: 12, color: '#6D28D9', fontWeight: 700, margin: 0 }}>
                + ₹{codTotal - codAdvance} cash on delivery · Total ₹{codTotal}
              </p>
            </div>

            <p style={{ fontSize: 11, color: '#9CA3AF', margin: '0 0 6px' }}>
              Confirm your order by paying a small advance. Pay the rest when you receive it.
            </p>

            {totalCodSavings > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ fontSize: 11 }}>💰</span>
                <span style={{ fontSize: 11, color: '#059669', fontWeight: 700 }}>
                  Saving ₹{totalCodSavings} on this order
                </span>
              </div>
            )}
          </div>
        </div>
      </button>

      {/* ── Switch to prepaid nudge ── */}
      {paymentMethod === 'cod' && prepaidOffer && prepaidSaving > 0 && (
        <div style={{
          background: 'linear-gradient(135deg,#FFF7ED,#FEF3C7)',
          borderRadius: 16, padding: '14px 16px',
          border: '1.5px solid #FCD34D',
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: '#FCD34D', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 20 }}>
            💡
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 900, color: '#92400E', margin: '0 0 2px' }}>
              Save ₹{prepaidSaving} more by paying online!
            </p>
            <p style={{ fontSize: 12, color: '#D97706', margin: 0 }}>
              {prepaidLabel || `${prepaidPct}% extra off`} on prepaid orders
            </p>
          </div>
          <button onClick={(e) => { e.stopPropagation(); setPaymentMethod('razorpay') }} style={{
            padding: '9px 16px', background: 'linear-gradient(135deg,#0197a6,#017d89)',
            color: '#fff', border: 'none', borderRadius: 12, fontSize: 12, fontWeight: 800,
            cursor: 'pointer', flexShrink: 0, whiteSpace: 'nowrap',
            boxShadow: '0 3px 10px rgba(1,151,166,0.35)'
          }}>
            Switch →
          </button>
        </div>
      )}

      {/* ── Order Summary ── */}
      <div style={{ ...card, padding: 16 }}>
        <p style={{ fontSize: 14, fontWeight: 800, color: '#111827', margin: '0 0 14px' }}>Order Summary</p>
        <PriceSummary />
      </div>

      {/* ── Place Order Button ── */}
      <button onClick={handlePlaceOrder} disabled={isProcessing} style={{
        width: '100%', padding: '18px 0',
        background: isProcessing ? '#9CA3AF' : paymentMethod === 'cod'
          ? 'linear-gradient(135deg,#7C3AED,#6D28D9)'
          : 'linear-gradient(135deg,#0197a6,#017d89)',
        color: '#fff', border: 'none', borderRadius: 18, fontWeight: 900, fontSize: 17,
        cursor: isProcessing ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        boxShadow: isProcessing ? 'none' : paymentMethod === 'cod'
          ? '0 6px 20px rgba(124,58,237,0.4)'
          : '0 6px 20px rgba(1,151,166,0.4)',
        boxSizing: 'border-box', transition: 'all 0.18s'
      }}>
        {isProcessing
          ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Processing...</>
          : <><Lock size={16} style={{ flexShrink: 0 }} /> Place Order · Pay ₹{payNow.toLocaleString()} →</>}
      </button>
      {paymentMethod === 'cod' && (
        <p style={{ fontSize: 11, color: '#8B5CF6', textAlign: 'center', margin: 0, fontWeight: 600 }}>
          ₹{codAdvance} advance now + ₹{codTotal - codAdvance} on delivery
        </p>
      )}
      <p style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', margin: 0 }}>🔒 100% Secure · Powered by Razorpay</p>
    </div>
  )

  const STEPS = [<ReviewStep key="r" />, <AddressStep key="a" />, <PaymentStep key="p" />]

  return (
    <>
      <style>{`
        *,*::before,*::after { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .co-page { min-height: 100vh; background: #F9FAFB; overflow-x: hidden; }
        .co-inner { max-width: 1060px; margin: 0 auto; padding: 14px 12px 48px; width: 100%; }
        .co-grid { display: grid; grid-template-columns: 1fr; gap: 14px; align-items: start; }
        .co-grid > * { min-width: 0; }
        .co-sidebar { display: none; }
        @media (min-width: 1024px) {
          .co-grid { grid-template-columns: 1fr 360px; }
          .co-sidebar { display: block; }
        }
        .rv-item { display: flex; gap: 10px; padding: 12px 14px; align-items: flex-start; }
        .rv-item + .rv-item { border-top: 1px solid #F9FAFB; }
        .rv-img { width: 56px; height: 56px; border-radius: 10px; overflow: hidden; background: #F3F4F6; flex-shrink: 0; position: relative; display: flex; align-items: center; justify-content: center; }
        .rv-content { flex: 1; min-width: 0; }
        .rv-name { font-size: 13px; font-weight: 700; color: #111827; margin: 0 0 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .rv-size { font-size: 11px; color: #9CA3AF; margin: 0 0 8px; }
        .rv-bottom { display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: nowrap; }
        .rv-qty { display: flex; align-items: center; border: 1.5px solid #E5E7EB; border-radius: 7px; overflow: hidden; flex-shrink: 0; }
        .rv-qty button { width: 28px; height: 26px; border: none; background: #F9FAFB; font-size: 15px; font-weight: 700; cursor: pointer; color: #374151; display: flex; align-items: center; justify-content: center; }
        .rv-qty span { width: 24px; text-align: center; font-size: 12px; font-weight: 700; color: #111827; }
        .rv-price-grp { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .rv-price { font-size: 13px; font-weight: 800; color: #111827; white-space: nowrap; }
        .rv-del { border: none; background: transparent; cursor: pointer; padding: 3px; color: #D1D5DB; display: flex; flex-shrink: 0; }
        .offer-banner { border-radius: 12px; padding: 11px 14px; display: flex; align-items: center; gap: 10; overflow: hidden; }
        .offer-banner-text { flex: 1; min-width: 0; }
      `}</style>

      <div className="co-page">
        <div className="co-inner">
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <button onClick={() => step > 0 ? setStep(step - 1) : router.back()} style={{ width: 36, height: 36, border: '1.5px solid #E5E7EB', borderRadius: 10, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ChevronLeft size={18} style={{ color: '#374151' }} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#111827', margin: 0 }}>Checkout</h1>
              <p style={{ fontSize: 12, color: '#9CA3AF', margin: 0 }}>{totalQty} item{totalQty > 1 ? 's' : ''} · ₹{totalPrice.toLocaleString()}</p>
            </div>
          </div>

          <Steps step={step} />

          <div className="co-grid">
            <div style={{ minWidth: 0, width: '100%' }}>{STEPS[step]}</div>
            <div className="co-sidebar">
              {/* Desktop sidebar */}
              <div style={{ ...card, padding: 20, position: 'sticky', top: 16 }}>
                <p style={{ fontSize: 15, fontWeight: 800, color: '#111827', margin: '0 0 16px' }}>Order Summary</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                  {items.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 10, overflow: 'hidden', background: '#F3F4F6', flexShrink: 0, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {item.image ? <Image src={item.image} alt={item.name} fill sizes="44px" style={{ objectFit: 'cover' }} /> : <span>🌿</span>}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                        <p style={{ fontSize: 11, color: '#9CA3AF', margin: '1px 0 0' }}>{item.selectedSize && `${item.selectedSize} · `}Qty: {item.quantity}</p>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#111827', flexShrink: 0 }}>₹{(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 14 }}><PriceSummary /></div>

                {/* Savings highlight on desktop */}
                {step === 2 && paymentMethod === 'razorpay' && totalPrepaidSavings > 0 && (
                  <div style={{ marginTop: 14, background: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', borderRadius: 12, padding: '10px 14px', textAlign: 'center' }}>
                    <p style={{ fontSize: 13, fontWeight: 800, color: '#065F46', margin: 0 }}>🎉 Total savings: ₹{totalPrepaidSavings}</p>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 8, marginTop: 16, paddingTop: 14, borderTop: '1px solid #F9FAFB' }}>
                  {[['🔒', 'Secure'], ['🚚', 'Fast Ship'], ['↩️', 'Easy Return']].map(([e, l]) => (
                    <div key={l} style={{ flex: 1, background: '#F9FAFB', borderRadius: 10, padding: '8px 4px', textAlign: 'center' }}>
                      <div style={{ fontSize: 16 }}>{e}</div>
                      <div style={{ fontSize: 10, color: '#6B7280', fontWeight: 600 }}>{l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {showLogin && <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} onSuccess={() => { setShowLogin(false); goTo(1) }} />}
    </>
  )
}
