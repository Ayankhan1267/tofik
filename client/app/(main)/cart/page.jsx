'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Trash2, ShoppingBag, Tag, ArrowRight, ChevronRight, X, CheckCircle, Loader2, Copy, TrendingDown, Sparkles } from 'lucide-react'
import useCartStore from '@/store/cartStore'
import useUserStore from '@/store/userStore'
import { useApplyCoupon, useAvailableCoupons } from '@/hooks/useCoupons'
import { apiClient } from '@/lib/api'
import { toast } from 'sonner'

async function fetchOffers() {
  try {
    const r = await apiClient.get('/offers/active')
    return r?.data || []
  } catch { return [] }
}

export default function CartPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useUserStore()
  const { items, totalPrice, updateQuantity, removeFromCart, appliedCoupon, couponDiscount, applyCoupon, removeCoupon, setActiveOffers, getFinalTotal } = useCartStore()
  const { data: availableCoupons } = useAvailableCoupons(user?._id, { enabled: isAuthenticated })
  const applyCouponMutation = useApplyCoupon()

  const [offers, setOffers] = useState([])
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [showCoupons, setShowCoupons] = useState(false)

  useEffect(() => {
    fetchOffers().then(o => { setOffers(o); setActiveOffers(o) })
  }, [])

  if (items.length === 0) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 56, marginBottom: 12 }}>🛒</div>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111827', margin: '0 0 8px' }}>Your cart is empty</h2>
        <p style={{ fontSize: 13, color: '#6B7280', margin: '0 0 20px' }}>Looks like you haven't added anything yet</p>
        <Link href="/products" style={{ background: '#0197a6', color: '#fff', padding: '12px 24px', borderRadius: 12, fontWeight: 700, fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          Shop Now <ArrowRight style={{ width: 16, height: 16 }} />
        </Link>
      </div>
    )
  }

  const { afterCoupon, shipping } = getFinalTotal()
  const totalQty = items.reduce((s, i) => s + i.quantity, 0)

  const bxgyOffer    = offers.find(o => o.type === 'buy_x_get_y' && o.isActive)
  const bxgyApplied  = bxgyOffer && totalQty >= bxgyOffer.buyQty
  const bxgyNeed     = bxgyOffer ? Math.max(0, bxgyOffer.buyQty - totalQty) : 0

  const freeGiftOffer    = offers.find(o => o.type === 'free_gift' && o.isActive)
  const freeGiftUnlocked = freeGiftOffer && totalPrice >= (freeGiftOffer.minOrderAmount || 0)
  const freeGiftProgress = freeGiftOffer ? Math.min(100, (totalPrice / (freeGiftOffer.minOrderAmount || 1)) * 100) : 0
  const freeGiftNeeds    = freeGiftOffer ? Math.max(0, (freeGiftOffer.minOrderAmount || 0) - totalPrice) : 0

  const prepaidOffer    = offers.find(o => o.type === 'prepaid_discount' && o.isActive)
  const prepaidSavingAmt = prepaidOffer
    ? (prepaidOffer.discountType === 'percent'
        ? Math.round(afterCoupon * (prepaidOffer.discountValue || 0) / 100)
        : (prepaidOffer.discountValue || 0))
    : 0

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return
    setCouponError('')
    try {
      const result = await applyCouponMutation.mutateAsync({ code: couponInput.toUpperCase(), orderAmount: totalPrice })
      applyCoupon(result.data, result.data?.displayDiscount)
      setCouponInput('')
      toast.success('Coupon applied!')
    } catch (err) {
      setCouponError(err?.response?.data?.message || 'Invalid coupon code')
    }
  }

  const totalSavings = couponDiscount + (shipping === 0 ? 50 : 0)
  const orderTotal   = afterCoupon + shipping

  return (
    <div style={{ minHeight: '100vh', background: '#F8F9FA' }}>
      <style>{`
        *,*::before,*::after{box-sizing:border-box}
        @keyframes spin{to{transform:rotate(360deg)}}
        .cart-page{max-width:1100px;margin:0 auto;padding:14px 12px 100px;width:100%}
        @media(min-width:1024px){.cart-page{padding-bottom:48px}}
        .cart-grid{display:grid;grid-template-columns:1fr;gap:12px}
        @media(min-width:1024px){.cart-grid{grid-template-columns:1fr 360px}}
        .offer-bar{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
        .offer-bar::-webkit-scrollbar{display:none}
        .offer-pill{flex-shrink:0;display:inline-flex;align-items:center;gap:5px;padding:7px 12px;border-radius:50px;font-size:11px;font-weight:700;white-space:nowrap;border:1.5px solid transparent;cursor:default}
        .item-row{display:flex;gap:10px;padding:12px 14px;align-items:flex-start}
        .item-row+.item-row{border-top:1px solid #F3F4F6}
        .item-content{flex:1;min-width:0}
        .item-meta{font-size:13px;font-weight:700;color:#111827;margin:0 0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .item-size{font-size:11px;color:#9CA3AF;margin:0 0 8px}
        .item-bottom{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:nowrap}
        .qty-btn{display:flex;align-items:center;border:1.5px solid #E5E7EB;border-radius:8px;overflow:hidden;background:#fff;flex-shrink:0}
        .qty-btn button{width:30px;height:30px;border:none;background:#F9FAFB;font-size:16px;font-weight:700;cursor:pointer;color:#374151;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .qty-btn span{width:26px;text-align:center;font-size:13px;font-weight:800;color:#111827}
        .item-price-row{display:flex;align-items:center;gap:8px;flex-shrink:0}
        .item-price{font-size:14px;font-weight:900;color:#111827;white-space:nowrap}
        .del-btn{width:30px;height:30px;border-radius:8px;border:1.5px solid #FEE2E2;background:#FFF5F5;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .coupon-row{display:flex;gap:8px}
        .coupon-input{flex:1;min-width:0;border:1.5px solid #E5E7EB;border-radius:10px;padding:11px 12px;font-size:13px;font-family:monospace;outline:none;letter-spacing:.04em;width:100%}
        .coupon-btn{padding:0 16px;background:#0197a6;color:#fff;border:none;border-radius:10px;font-weight:700;font-size:13px;cursor:pointer;flex-shrink:0;display:flex;align-items:center;gap:5px;height:44px}
        .coupon-btn:disabled{opacity:.5;cursor:not-allowed}
        .mobile-bar{display:flex;position:fixed;bottom:0;left:0;right:0;background:rgba(255,255,255,0.97);border-top:1.5px solid #E5E7EB;padding:12px 16px;padding-bottom:max(12px,env(safe-area-inset-bottom));z-index:100;align-items:center;gap:12px;backdrop-filter:blur(12px)}
        @media(min-width:1024px){.mobile-bar{display:none}}
        .desktop-summary{display:none}
        @media(min-width:1024px){.desktop-summary{display:block}}
        .card{background:#fff;border-radius:16px;box-shadow:0 1px 6px rgba(0,0,0,0.07);overflow:hidden}
      `}</style>

      <div className="cart-page">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <button onClick={() => router.back()} style={{ width: 36, height: 36, border: '1.5px solid #E5E7EB', borderRadius: 10, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ChevronRight style={{ width: 17, height: 17, transform: 'rotate(180deg)', color: '#374151' }} />
          </button>
          <div>
            <h1 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>My Bag</h1>
            <p style={{ fontSize: 11, color: '#6B7280', margin: 0 }}>{totalQty} item{totalQty !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {/* ── Offer Pill Bar ── */}
        {offers.length > 0 && (
          <div style={{ marginBottom: 12 }}>
            <div className="offer-bar">
              {bxgyOffer && (
                <div className="offer-pill" style={{ background: bxgyApplied ? '#D1FAE5' : '#EFF6FF', borderColor: bxgyApplied ? '#6EE7B7' : '#BFDBFE', color: bxgyApplied ? '#065F46' : '#1E40AF' }}>
                  🛍️ {bxgyApplied ? `Buy ${bxgyOffer.buyQty} Get ${bxgyOffer.getQty} ✓` : `Add ${bxgyNeed} → Get 1 Free`}
                </div>
              )}
              {freeGiftOffer && (
                <div className="offer-pill" style={{ background: freeGiftUnlocked ? '#FEF3C7' : '#FFFBEB', borderColor: freeGiftUnlocked ? '#FCD34D' : '#FDE68A', color: '#92400E' }}>
                  🎁 {freeGiftUnlocked ? 'Free Gift Unlocked!' : `₹${freeGiftNeeds} more → Free Gift`}
                </div>
              )}
              {prepaidOffer && (
                <div className="offer-pill" style={{ background: '#EFF6FF', borderColor: '#BFDBFE', color: '#1E40AF' }}>
                  💳 Extra {prepaidOffer.discountValue}{prepaidOffer.discountType === 'percent' ? '%' : '₹'} off on Prepaid
                </div>
              )}
              <div className="offer-pill" style={{ background: shipping === 0 ? '#ECFDF5' : '#F9FAFB', borderColor: shipping === 0 ? '#A7F3D0' : '#E5E7EB', color: shipping === 0 ? '#065F46' : '#6B7280' }}>
                🚚 {shipping === 0 ? 'Free Delivery!' : 'Free delivery above ₹499'}
              </div>
            </div>
          </div>
        )}

        <div className="cart-grid">
          {/* ── LEFT COLUMN ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>

            {/* Buy X Get Y Banner */}
            {bxgyOffer && (
              <div className="card" style={{ border: `1.5px solid ${bxgyApplied ? '#6EE7B7' : '#BFDBFE'}` }}>
                <div style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10, background: bxgyApplied ? 'linear-gradient(135deg,#D1FAE5,#A7F3D0)' : 'linear-gradient(135deg,#EFF6FF,#DBEAFE)' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: bxgyApplied ? 'rgba(5,150,105,0.15)' : 'rgba(37,99,235,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🛍️</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 800, color: bxgyApplied ? '#065F46' : '#1E40AF', margin: '0 0 2px' }}>
                      {bxgyApplied ? `✅ ${bxgyOffer.name} Applied!` : bxgyOffer.name}
                    </p>
                    <p style={{ fontSize: 11, color: bxgyApplied ? '#059669' : '#2563EB', margin: 0 }}>
                      {bxgyApplied
                        ? `You get ${bxgyOffer.getQty} item${bxgyOffer.getQty > 1 ? 's' : ''} FREE 🎉`
                        : `Add ${bxgyNeed} more item${bxgyNeed !== 1 ? 's' : ''} — Buy ${bxgyOffer.buyQty} Get ${bxgyOffer.getQty} Free`}
                    </p>
                  </div>
                  {bxgyApplied && <CheckCircle style={{ width: 20, height: 20, color: '#059669', flexShrink: 0 }} />}
                </div>
              </div>
            )}

            {/* Free Gift Progress */}
            {freeGiftOffer && (
              <div className="card" style={{ border: '1.5px solid #FDE68A', padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 24, flexShrink: 0 }}>🎁</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 800, color: '#92400E', margin: '0 0 1px' }}>
                      {freeGiftUnlocked ? '🎉 Free Gift Unlocked!' : 'Unlock Your Free Gift'}
                    </p>
                    <p style={{ fontSize: 11, color: '#D97706', margin: 0 }}>
                      {freeGiftUnlocked
                        ? `${freeGiftOffer.giftName || 'Surprise gift'} worth ₹${freeGiftOffer.giftValue || 199} is yours!`
                        : `Add ₹${freeGiftNeeds} more · ${freeGiftOffer.giftName || 'Surprise gift'} worth ₹${freeGiftOffer.giftValue || 199}`}
                    </p>
                  </div>
                  {freeGiftOffer.giftImage && (
                    <div style={{ width: 40, height: 40, borderRadius: 8, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                      <Image src={freeGiftOffer.giftImage} alt="Gift" fill style={{ objectFit: 'cover' }} />
                    </div>
                  )}
                </div>
                <div style={{ height: 7, background: '#FEF3C7', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${freeGiftProgress}%`, background: freeGiftUnlocked ? 'linear-gradient(90deg,#10B981,#059669)' : 'linear-gradient(90deg,#F59E0B,#D97706)', borderRadius: 4, transition: 'width 0.5s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                  <span style={{ fontSize: 10, color: '#D97706', fontWeight: 600 }}>₹{Math.min(totalPrice, freeGiftOffer.minOrderAmount || 0)} / ₹{freeGiftOffer.minOrderAmount || 0}</span>
                  {!freeGiftUnlocked && <span style={{ fontSize: 10, color: '#9CA3AF' }}>{Math.round(freeGiftProgress)}%</span>}
                </div>
              </div>
            )}

            {/* Cart Items */}
            <div className="card">
              <div style={{ padding: '12px 14px 10px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: 7 }}>
                <ShoppingBag style={{ width: 16, height: 16, color: '#0197a6', flexShrink: 0 }} />
                <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Your Items ({totalQty})</span>
              </div>

              {items.map((item, idx) => (
                <div key={idx} className="item-row">
                  <div style={{ width: 64, height: 64, borderRadius: 12, overflow: 'hidden', background: '#F3F4F6', flexShrink: 0, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.image
                      ? <Image src={item.image} alt={item.name} fill sizes="64px" style={{ objectFit: 'cover' }} />
                      : <span style={{ fontSize: 22 }}>🌿</span>}
                  </div>
                  <div className="item-content">
                    <p className="item-meta">{item.name}</p>
                    {item.selectedSize && <p className="item-size">Size: {item.selectedSize}</p>}
                    <div className="item-bottom">
                      <div className="qty-btn">
                        <button onClick={() => updateQuantity(item.id, item.selectedSize, item.variantId, item.quantity - 1)}>−</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.selectedSize, item.variantId, item.quantity + 1)}>+</button>
                      </div>
                      <div className="item-price-row">
                        <div>
                          <div className="item-price">₹{(item.price * item.quantity).toLocaleString()}</div>
                          {item.quantity > 1 && <div style={{ fontSize: 10, color: '#9CA3AF', textAlign: 'right' }}>₹{item.price} each</div>}
                        </div>
                        <button onClick={() => removeFromCart(item.id, item.selectedSize, item.variantId)} className="del-btn">
                          <Trash2 style={{ width: 13, height: 13, color: '#EF4444' }} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ padding: '10px 14px', background: '#FAFAFA', borderTop: '1px solid #F3F4F6' }}>
                <Link href="/products" style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: '#0197a6', fontWeight: 600, textDecoration: 'none' }}>
                  <span style={{ fontSize: 15 }}>+</span> Add more products
                </Link>
              </div>
            </div>

            {/* Prepaid Offer Banner */}
            {prepaidOffer && (
              <div style={{ background: 'linear-gradient(135deg,#0197a6,#017d89)', borderRadius: 16, padding: '14px', overflow: 'hidden', position: 'relative' }}>
                <div style={{ position: 'absolute', top: -12, right: -12, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
                <div style={{ position: 'absolute', bottom: -18, left: 8, width: 90, height: 90, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative', zIndex: 1 }}>
                  <div style={{ width: 42, height: 42, borderRadius: 12, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>💳</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 900, color: '#fff', margin: '0 0 2px', lineHeight: 1.3 }}>
                      {prepaidOffer.label || `Extra ${prepaidOffer.discountValue}${prepaidOffer.discountType === 'percent' ? '%' : '₹'} off on Online Payment`}
                    </p>
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)', margin: 0 }}>
                      Pay online at checkout · Save ₹{prepaidSavingAmt} extra
                    </p>
                  </div>
                  <div style={{ background: '#FCD34D', borderRadius: 10, padding: '5px 10px', color: '#92400E', fontSize: 12, fontWeight: 900, flexShrink: 0, whiteSpace: 'nowrap' }}>
                    {prepaidOffer.discountValue}{prepaidOffer.discountType === 'percent' ? '%' : '₹'} OFF
                  </div>
                </div>
              </div>
            )}

            {/* Coupon */}
            <div className="card" style={{ padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
                <Tag style={{ width: 15, height: 15, color: '#0197a6', flexShrink: 0 }} />
                <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Apply Coupon</span>
              </div>

              {appliedCoupon ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#ECFDF5', border: '1.5px solid #A7F3D0', borderRadius: 12, padding: '11px 14px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <CheckCircle style={{ width: 14, height: 14, color: '#059669', flexShrink: 0 }} />
                      <span style={{ fontSize: 13, fontWeight: 800, color: '#065F46', fontFamily: 'monospace' }}>{appliedCoupon.code}</span>
                    </div>
                    <p style={{ fontSize: 11, color: '#059669', margin: '3px 0 0', fontWeight: 600 }}>🎉 You save ₹{couponDiscount}</p>
                  </div>
                  <button onClick={removeCoupon} style={{ width: 26, height: 26, border: '1px solid #A7F3D0', borderRadius: 7, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <X style={{ width: 12, height: 12, color: '#6B7280' }} />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="coupon-row" style={{ marginBottom: 8 }}>
                    <input
                      value={couponInput}
                      onChange={e => { setCouponInput(e.target.value.toUpperCase()); setCouponError('') }}
                      onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                      placeholder="Enter coupon code"
                      className="coupon-input"
                    />
                    <button onClick={handleApplyCoupon} disabled={applyCouponMutation.isPending || !couponInput} className="coupon-btn">
                      {applyCouponMutation.isPending ? <Loader2 style={{ width: 13, height: 13, animation: 'spin 1s linear infinite' }} /> : 'Apply'}
                    </button>
                  </div>
                  {couponError && <p style={{ fontSize: 12, color: '#EF4444', margin: '0 0 8px' }}>{couponError}</p>}

                  {availableCoupons?.length > 0 && (
                    <>
                      <button onClick={() => setShowCoupons(!showCoupons)} style={{ fontSize: 12, color: '#0197a6', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        🎫 {showCoupons ? 'Hide coupons' : `View ${availableCoupons.length} offer${availableCoupons.length > 1 ? 's' : ''}`}
                      </button>
                      {showCoupons && (
                        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 7 }}>
                          {availableCoupons.map(c => (
                            <button key={c._id} onClick={() => { setCouponInput(c.code); setShowCoupons(false) }}
                              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '10px 12px', background: '#F9FAFB', border: '1.5px solid #E5E7EB', borderRadius: 10, cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                  <span style={{ fontSize: 12, fontWeight: 800, color: '#0197a6', fontFamily: 'monospace' }}>{c.code}</span>
                                  <Copy style={{ width: 10, height: 10, color: '#9CA3AF' }} />
                                </div>
                                <p style={{ fontSize: 11, color: '#6B7280', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.description || `Save ${c.discountType === 'percentage' ? c.discount + '%' : '₹' + c.discount}`}</p>
                              </div>
                              <span style={{ fontSize: 11, fontWeight: 800, color: '#059669', background: '#ECFDF5', padding: '3px 8px', borderRadius: 7, flexShrink: 0, whiteSpace: 'nowrap' }}>
                                {c.discountType === 'percentage' ? `${c.discount}% OFF` : `₹${c.discount} OFF`}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* ── Order Summary (mobile only, shown inline) ── */}
            <div className="card" style={{ padding: '16px 14px' }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, color: '#111827', margin: '0 0 14px' }}>Order Summary</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#6B7280' }}>
                  <span>Subtotal ({totalQty} items)</span><span>₹{totalPrice.toLocaleString()}</span>
                </div>
                {couponDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669', fontWeight: 600 }}>
                    <span>Coupon ({appliedCoupon?.code})</span><span>−₹{couponDiscount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: shipping === 0 ? '#059669' : '#6B7280', fontWeight: shipping === 0 ? 600 : 400 }}>
                  <span>Shipping</span><span>{shipping === 0 ? 'FREE 🚚' : `₹${shipping}`}</span>
                </div>
                {shipping > 0 && totalPrice < 499 && (
                  <div style={{ background: '#FFF7ED', border: '1px solid #FDE68A', borderRadius: 8, padding: '7px 10px', fontSize: 11, color: '#92400E', fontWeight: 600 }}>
                    🚚 Add ₹{499 - totalPrice} more for FREE shipping!
                  </div>
                )}
                {totalSavings > 0 && (
                  <div style={{ background: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', border: '1px solid #A7F3D0', borderRadius: 10, padding: '9px 12px', textAlign: 'center' }}>
                    <p style={{ fontSize: 12, fontWeight: 800, color: '#065F46', margin: 0 }}>🎉 Saving ₹{totalSavings} on this order!</p>
                  </div>
                )}
                <div style={{ borderTop: '2px dashed #F3F4F6', paddingTop: 10, marginTop: 2 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 18, color: '#111827' }}>
                    <span>Total</span><span>₹{orderTotal.toLocaleString()}</span>
                  </div>
                  <p style={{ fontSize: 10, color: '#9CA3AF', margin: '3px 0 0', textAlign: 'right' }}>Inclusive of all taxes</p>
                </div>
                {prepaidOffer && prepaidSavingAmt > 0 && (
                  <div style={{ background: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)', borderRadius: 10, padding: '9px 12px', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <TrendingDown style={{ width: 14, height: 14, color: '#2563EB', flexShrink: 0 }} />
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#1E40AF', margin: 0 }}>
                      Pay online & save extra ₹{prepaidSavingAmt}!
                    </p>
                  </div>
                )}
              </div>

              {/* Desktop checkout button (inside card, shows on desktop only) */}
              <div className="desktop-summary">
                <button onClick={() => router.push('/checkout')}
                  style={{ width: '100%', marginTop: 16, padding: '14px 0', background: 'linear-gradient(135deg,#0197a6,#017d89)', color: '#fff', border: 'none', borderRadius: 14, fontWeight: 800, fontSize: 15, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, boxShadow: '0 4px 14px rgba(1,151,166,0.35)' }}>
                  Proceed to Checkout <ArrowRight style={{ width: 16, height: 16 }} />
                </button>
                <p style={{ fontSize: 10, color: '#9CA3AF', textAlign: 'center', margin: '8px 0 0' }}>🔒 Secure checkout · 100% Authentic</p>
              </div>
            </div>

          </div>
          {/* Desktop right column — hidden on mobile via .desktop-summary inside the card above */}
          <div />
        </div>
      </div>

      {/* ── Mobile Sticky Checkout Bar ── */}
      <div className="mobile-bar">
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 11, color: '#6B7280', margin: 0 }}>
            {prepaidOffer && prepaidSavingAmt > 0 ? `Save ₹${prepaidSavingAmt} with prepaid` : 'Total'}
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
            <p style={{ fontSize: 18, fontWeight: 900, color: '#111827', margin: 0 }}>₹{orderTotal.toLocaleString()}</p>
          </div>
        </div>
        <button onClick={() => router.push('/checkout')} style={{ padding: '13px 18px', background: 'linear-gradient(135deg,#0197a6,#017d89)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, boxShadow: '0 4px 12px rgba(1,151,166,0.35)', whiteSpace: 'nowrap' }}>
          Checkout <ArrowRight style={{ width: 15, height: 15 }} />
        </button>
      </div>
    </div>
  )
}
