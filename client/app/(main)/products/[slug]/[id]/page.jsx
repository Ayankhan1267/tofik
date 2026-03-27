'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import {
  Star, Heart, ShoppingCart, Info, BookOpenCheck, HelpCircle,
  Sparkles, BadgeCheck, CheckCircle2, FlaskConical, Truck, RotateCcw,
  Shield, Zap, Leaf, Droplets, Sun, Wind, Smile, Eye, Clock, Award
} from 'lucide-react'
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from '@/components/ui/breadcrumb'
import { ProductImageCarousel } from '@/components/product/ProductImageCarousel'
import { cn } from '@/lib/utils'
import useCartStore from '@/store/cartStore'
import useWishlistStore from '@/store/wishlistStore'
import { toast } from 'sonner'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import FrequentlyBoughtTogether from '@/components/product/FrequentlyBoughtTogether'
import { useProduct } from '@/hooks/useProducts'
import { Skeleton } from '@/components/ui/skeleton'
import CustomerReviews from '@/components/common/Review/CustomerReviews'
import { useProductReviews } from '@/hooks/useReviews'
import { Carousel, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import Autoplay from 'embla-carousel-autoplay'
import ProductPoster from '@/components/product/ProductPoster'
import ProductShare from '@/components/product/ProductShare'

/* ─── Ingredient emoji map ───────────────────────────── */
const ING_MAP = {
  masoor:'🫘', moong:'🌱', oat:'🌾', chana:'🫘', rice:'🍚', urad:'🫘',
  vitamin:'✨', niacinamide:'💧', hyaluronic:'💦', ceramide:'🛡️', retinol:'⭐',
  zinc:'🔬', caffeine:'⚡', aloe:'🌵', peptide:'🧬', salicylic:'🧪',
  kojic:'🍊', squalane:'🫧', glycerin:'💧', arbutin:'🌸', centella:'🍃',
  green:'🍵', turmeric:'🟡', rose:'🌹', charcoal:'🖤', papaya:'🍈',
  lemon:'🍋', honey:'🍯', coconut:'🥥', shea:'🫙', aha:'🔮', bha:'🔮',
}
function ingEmoji(name = '') {
  const n = name.toLowerCase()
  for (const [k, v] of Object.entries(ING_MAP)) if (n.includes(k)) return v
  return '🌿'
}

/* ─── Attributes config ──────────────────────────────── */
const ATTRS = [
  { key: 'paraben_free',         label: 'Paraben Free',      icon: '🚫', bg: '#FEE2E2', color: '#DC2626' },
  { key: 'sulfate_free',         label: 'Sulfate Free',      icon: '💧', bg: '#DBEAFE', color: '#2563EB' },
  { key: 'clinically_tested',    label: 'Clinically Tested', icon: '🔬', bg: '#EDE9FE', color: '#7C3AED' },
  { key: 'cruelty_free',         label: 'Cruelty Free',      icon: '🐰', bg: '#FCE7F3', color: '#DB2777' },
  { key: 'vegan',                label: '100% Vegan',        icon: '🌱', bg: '#D1FAE5', color: '#059669' },
  { key: 'dermatologist_tested', label: 'Derm Tested',       icon: '👩‍⚕️', bg: '#CCFBF1', color: '#0D9488' },
]

/* ─── Ingredient card palettes ───────────────────────── */
const ING_PAL = [
  { from:'#ECFDF5', to:'#D1FAE5', border:'#A7F3D0', dot:'#059669', text:'#064E3B' },
  { from:'#EFF6FF', to:'#DBEAFE', border:'#BFDBFE', dot:'#2563EB', text:'#1E3A5F' },
  { from:'#FDF4FF', to:'#F3E8FF', border:'#E9D5FF', dot:'#9333EA', text:'#4A1D96' },
  { from:'#FFFBEB', to:'#FEF3C7', border:'#FDE68A', dot:'#D97706', text:'#451A03' },
  { from:'#FFF1F2', to:'#FFE4E6', border:'#FECDD3', dot:'#E11D48', text:'#881337' },
  { from:'#F0FDFA', to:'#CCFBF1', border:'#99F6E4', dot:'#0D9488', text:'#134E4A' },
]

/* ─── Compact qty control ────────────────────────────── */
function Qty({ val, set, size = 'md' }) {
  const isLg = size === 'lg'
  return (
    <div style={{ display:'flex', alignItems:'center', border:'2px solid #E5E7EB', borderRadius: isLg ? 14 : 12, overflow:'hidden', flexShrink:0, background:'#fff' }}>
      <button onClick={() => set(Math.max(1, val - 1))}
        style={{ width: isLg ? 44 : 36, height: isLg ? 48 : 40, display:'flex', alignItems:'center', justifyContent:'center', fontSize: isLg ? 20 : 18, fontWeight:700, color:'#374151', background:'transparent', border:'none', cursor:'pointer', flexShrink:0 }}>−</button>
      <span style={{ width: isLg ? 38 : 32, height: isLg ? 48 : 40, display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize: isLg ? 15 : 13, color:'#111827', borderLeft:'1px solid #E5E7EB', borderRight:'1px solid #E5E7EB', flexShrink:0 }}>{val}</span>
      <button onClick={() => set(val + 1)}
        style={{ width: isLg ? 44 : 36, height: isLg ? 48 : 40, display:'flex', alignItems:'center', justifyContent:'center', fontSize: isLg ? 20 : 18, fontWeight:700, color:'#374151', background:'transparent', border:'none', cursor:'pointer', flexShrink:0 }}>+</button>
    </div>
  )
}

/* ════════════════════════════════════════════════════════ */
function ProductDetails() {
  const { id }     = useParams()
  const addToCart  = useCartStore(s => s.addToCart)
  const buyNow     = useCartStore(s => s.buyNow)
  const toggleWish = useWishlistStore(s => s.toggleWishlist)
  const isWished   = useWishlistStore(s => s.isInWishlist)

  const { data: apiResponse, isLoading, error } = useProduct(id)
  const product = apiResponse?.data

  const { data: reviewData } = useProductReviews(id, { limit: 1 })
  const rating      = reviewData?.data?.averageRating || null
  const reviewCount = reviewData?.data?.pagination?.total || 0

  const [variantId, setVariantId] = useState(null)
  const [qty,       setQty]       = useState(1)
  const [deskSticky, setDeskSticky] = useState(false)

  const ctaRef = useRef(null)
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setDeskSticky(!e.isIntersecting), { threshold: 0 })
    if (ctaRef.current) obs.observe(ctaRef.current)
    return () => obs.disconnect()
  }, [product])

  const defaultV  = product?.variants?.find(v => v.isDefault) || product?.variants?.[0]
  const selV      = variantId ? product?.variants?.find(v => v._id === variantId) : defaultV
  const isFav     = isWished(id)
  const curPrice  = selV?.price?.discounted || product?.currentPrice || 0
  const origPrice = selV?.price?.original  || product?.basePrice    || 0
  const discount  = origPrice > curPrice ? Math.round(((origPrice - curPrice) / origPrice) * 100) : null
  const savings   = origPrice > curPrice ? origPrice - curPrice : null
  const primaryImg = () => product?.images?.find(i => i.isPrimary)?.url || product?.images?.[0]?.url

  const doAdd = () => {
    if (!product || !selV) return
    addToCart({ id: product._id, name: product.name, price: curPrice, image: primaryImg(), selectedSize: selV.size, variantId: selV._id, quantity: qty })
    toast.success(`${qty} item(s) added to cart`)
    setQty(1)
  }
  const doBuy = () => {
    if (!product || !selV) return
    buyNow({ id: product._id, name: product.name, price: curPrice, image: primaryImg(), selectedSize: selV.size, variantId: selV._id, quantity: qty })
    setQty(1)
  }
  const doWish = () => {
    if (!product) return
    const added = toggleWish({ id: product._id, name: product.name, image: primaryImg(), images: product.images, slug: product.slug, variants: product.variants, skinConcerns: product.skinConcerns, description: product.description, badges: product.badges, category: product.category })
    toast(added ? '❤️ Added to wishlist' : 'Removed from wishlist')
  }

  /* ── Loading ── */
  if (isLoading) return (
    <div className="min-h-screen bg-white overflow-hidden pb-28">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-3xl" />
          <div className="space-y-4">{[40,24,64,80,52,128].map((h,i)=><Skeleton key={i} style={{height:h}} className="rounded-2xl"/>)}</div>
        </div>
      </div>
    </div>
  )
  if (error || !product) return (
    <div className="min-h-screen flex items-center justify-center pb-28">
      <div className="text-center space-y-3">
        <p className="text-6xl">😕</p>
        <h2 className="text-xl font-bold text-gray-900">Product not found</h2>
        <button onClick={() => window.history.back()} className="px-6 py-2.5 bg-[#0197a6] text-white rounded-xl font-semibold text-sm">Go Back</button>
      </div>
    </div>
  )

  const images       = product.images?.sort((a,b)=>a.order-b.order)?.map(i=>i.url)||[]
  const keyBenefits  = product.keyBenefits  || []
  const skinConcerns = product.skinConcerns  || []
  const skinType     = product.skinType      || []
  const ingredients  = product.ingredients  || []
  const howToUse     = product.howToUse     || []
  const faqs         = product.faqs?.sort((a,b)=>(a.order||0)-(b.order||0)) || []
  const attrs        = product.attributes   || {}
  const shortDesc    = product.description?.short || ''
  const longDesc     = product.description?.long  || product.description?.short || ''
  const activeAttrs  = ATTRS.filter(a => attrs[a.key])

  const fbt = (product.frequentlyUsedProducts||[]).map(p => {
    const dv=p.variants?.find(v=>v.isDefault)||p.variants?.[0]
    const img=p.images?.find(i=>i.isPrimary)?.url||p.images?.[0]?.url
    const variants=(p.variants||[]).map(v=>({id:v._id||v.id,size:v.size,price:v.price?.discounted||v.price,originalPrice:v.price?.original||v.price,stock:v.stock,sku:v.sku,weight:v.weight,isDefault:v.isDefault||false,slug:v.slug||''}))
    return {id:p._id||p.id,badges:p.badges||[],name:p.name,category:p.category,image:img,images:p.images||[],slug:p.slug||'',price:dv?.price?.discounted||p.currentPrice||p.basePrice,originalPrice:dv?.price?.original||p.basePrice,discount:p.discountPercentage?`${p.discountPercentage}% OFF`:null,variants,sizes:variants.map(v=>v.size),defaultSize:dv?.size||'100g',defaultVariantId:dv?._id||dv?.id,skinConcerns:p.skinConcerns||[],description:p.description||{}}
  }).filter(Boolean)

  /* ══════════════════════════════════════════════════════ */
  return (
    /* overflow-x-hidden prevents any child from causing page zoom-out on mobile */
    <div className="min-h-screen bg-white" style={{ overflowX: 'hidden' }}>

      {/* ── MAIN CONTENT ───────────────────────────────── */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '12px 16px 160px', boxSizing: 'border-box' }}>

        {/* Breadcrumb */}
        <Breadcrumb className="mb-5">
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="/" className="text-gray-400 text-xs">Home</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbLink href="/products" className="text-gray-400 text-xs">Shop</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage className="text-gray-600 font-medium text-xs capitalize">{product.category}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* ══ HERO: Image + Info ══ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-12 mb-12" style={{ minWidth: 0 }}>

          {/* LEFT: Image */}
          <div style={{ position:'relative', minWidth: 0 }}>
            {/* Soft background glow */}
            <div style={{ position:'absolute', inset:-12, borderRadius:32, background:'linear-gradient(135deg,#E0F7FA 0%,#E8F5E9 50%,#F3E5F5 100%)', zIndex:0 }} />
            <div style={{ position:'relative', zIndex:1 }}>
              <ProductImageCarousel images={images} />
            </div>

            {/* Wishlist btn */}
            <button onClick={doWish} style={{ position:'absolute', top:12, right:12, zIndex:20, width:44, height:44, background:'rgba(255,255,255,0.95)', backdropFilter:'blur(8px)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 16px rgba(0,0,0,0.12)', border:'1px solid rgba(255,255,255,0.8)', cursor:'pointer', transition:'transform 0.15s' }}
              onMouseEnter={e=>e.currentTarget.style.transform='scale(1.1)'}
              onMouseLeave={e=>e.currentTarget.style.transform='scale(1)'}>
              <Heart style={{ width:20, height:20, fill: isFav?'#EF4444':'none', color: isFav?'#EF4444':'#9CA3AF' }} />
            </button>

            {/* Share btn */}
            <ProductShare product={product} price={curPrice} />

            {/* Badges */}
            <div style={{ position:'absolute', top:12, left:12, zIndex:20, display:'flex', flexDirection:'column', gap:6 }}>
              {product.badges?.includes('bestseller') && (
                <span style={{ background:'linear-gradient(135deg,#F59E0B,#D97706)', color:'#fff', fontSize:10, fontWeight:800, padding:'5px 10px', borderRadius:20, boxShadow:'0 2px 8px rgba(245,158,11,0.4)', letterSpacing:'0.05em' }}>⭐ BESTSELLER</span>
              )}
              {product.badges?.includes('new-arrival') && (
                <span style={{ background:'linear-gradient(135deg,#0197a6,#017d89)', color:'#fff', fontSize:10, fontWeight:800, padding:'5px 10px', borderRadius:20, boxShadow:'0 2px 8px rgba(1,151,166,0.4)' }}>✨ NEW LAUNCH</span>
              )}
              {discount && (
                <span style={{ background:'linear-gradient(135deg,#10B981,#059669)', color:'#fff', fontSize:11, fontWeight:800, padding:'5px 10px', borderRadius:20, boxShadow:'0 2px 8px rgba(16,185,129,0.4)' }}>{discount}% OFF</span>
              )}
            </div>
          </div>

          {/* RIGHT: Product info */}
          <div style={{ display:'flex', flexDirection:'column', gap:16, minWidth:0 }}>

            {/* Category tag + name */}
            <div>
              {product.category && (
                <div style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:11, fontWeight:800, color:'#0197a6', textTransform:'uppercase', letterSpacing:'0.08em', background:'rgba(1,151,166,0.08)', border:'1px solid rgba(1,151,166,0.2)', padding:'4px 12px', borderRadius:20, marginBottom:10 }}>
                  <Leaf style={{ width:12, height:12 }} />
                  {product.category}
                </div>
              )}
              <h1 style={{ fontSize:'clamp(22px,5vw,30px)', fontWeight:900, color:'#111827', lineHeight:1.25, margin:0, wordBreak:'break-word' }}>{product.name}</h1>
              {shortDesc && <p style={{ color:'#6B7280', fontSize:14, marginTop:8, lineHeight:1.6 }}>{shortDesc}</p>}
            </div>

            {/* Rating row */}
            <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
              {reviewCount > 0 && rating ? (
                <a href="#customer-reviews" onClick={e=>{e.preventDefault();document.getElementById('customer-reviews')?.scrollIntoView({behavior:'smooth'})}}
                  style={{ display:'flex', alignItems:'center', gap:8, textDecoration:'none', cursor:'pointer' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:4, background:'#F59E0B', borderRadius:8, padding:'4px 10px', boxShadow:'0 2px 6px rgba(245,158,11,0.3)' }}>
                    <Star style={{ width:13, height:13, fill:'#fff', color:'#fff' }} />
                    <span style={{ fontSize:13, fontWeight:800, color:'#fff' }}>{rating}</span>
                  </div>
                  <BadgeCheck style={{ width:16, height:16, fill:'#10B981', color:'#fff' }} />
                  <span style={{ fontSize:12, color:'#6B7280' }}>{reviewCount} verified reviews</span>
                </a>
              ) : (
                <div style={{ display:'flex', gap:2, alignItems:'center' }}>
                  {[1,2,3,4,5].map(s=><Star key={s} style={{ width:13, height:13, color:'#D1D5DB', fill:'#D1D5DB' }} />)}
                  <span style={{ fontSize:11, color:'#9CA3AF', marginLeft:6 }}>No reviews yet</span>
                </div>
              )}
              {skinType.length > 0 && skinType.slice(0,3).map((t,i) => (
                <span key={i} style={{ fontSize:11, fontWeight:600, background:'#F3F4F6', color:'#374151', padding:'3px 10px', borderRadius:20 }}>{t}</span>
              ))}
            </div>

            {/* ── PRICE CARD ── */}
            <div style={{ background:'linear-gradient(135deg,#F9FAFB 0%,#F0FDF4 100%)', borderRadius:20, border:'1px solid #E5E7EB', padding:'16px 20px', position:'relative', overflow:'hidden' }}>
              {discount && (
                <div style={{ position:'absolute', top:0, right:0, background:'linear-gradient(135deg,#10B981,#059669)', color:'#fff', fontSize:10, fontWeight:800, padding:'6px 14px', borderBottomLeftRadius:16, letterSpacing:'0.05em' }}>
                  SAVE {discount}%
                </div>
              )}
              <div style={{ display:'flex', alignItems:'baseline', gap:12, marginBottom:6 }}>
                <span style={{ fontSize:'clamp(28px,7vw,40px)', fontWeight:900, color:'#111827', lineHeight:1 }}>₹{curPrice}</span>
                {origPrice > curPrice && <span style={{ fontSize:18, color:'#9CA3AF', textDecoration:'line-through', fontWeight:500 }}>₹{origPrice}</span>}
              </div>
              {savings && (
                <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#D1FAE5', border:'1px solid #A7F3D0', borderRadius:10, padding:'4px 12px', marginBottom:6 }}>
                  <span style={{ fontSize:13, fontWeight:700, color:'#065F46' }}>🎉 You save ₹{savings}!</span>
                </div>
              )}
              <p style={{ fontSize:11, color:'#9CA3AF', margin:0 }}>Inclusive of all taxes · Free delivery on orders ₹499+</p>
            </div>

            {/* Variants */}
            {product.variants?.length > 0 && (
              <div>
                <p style={{ fontSize:13, fontWeight:700, color:'#374151', marginBottom:10 }}>
                  Size: <span style={{ color:'#0197a6', fontWeight:800 }}>{selV?.size}</span>
                </p>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {product.variants.map(v => {
                    const isSel = selV?._id === v._id
                    return (
                      <button key={v._id} onClick={() => setVariantId(v._id)}
                        style={{ position:'relative', padding:'10px 18px', border: isSel ? '2px solid #0197a6' : '2px solid #E5E7EB', borderRadius:16, fontSize:13, fontWeight:700, background: isSel ? '#0197a6' : '#fff', color: isSel ? '#fff' : '#374151', cursor:'pointer', transition:'all 0.15s', transform: isSel ? 'scale(1.05)' : 'scale(1)', boxShadow: isSel ? '0 4px 12px rgba(1,151,166,0.3)' : 'none' }}>
                        {v.size}
                        {v.stock != null && v.stock <= 5 && v.stock > 0 && (
                          <span style={{ position:'absolute', top:-8, right:-4, fontSize:9, fontWeight:700, background:'#FEE2E2', color:'#DC2626', padding:'2px 6px', borderRadius:10, border:'1px solid #FECACA' }}>Low stock</span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── CTA buttons (IntersectionObserver ref) ── */}
            <div ref={ctaRef}>
              <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:10 }}>
                <Qty val={qty} set={setQty} size="lg" />
                <button onClick={doAdd}
                  style={{ flex:1, height:48, border:'2px solid #0197a6', color:'#0197a6', fontWeight:700, borderRadius:16, background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, fontSize:14, transition:'all 0.15s' }}
                  onMouseEnter={e=>{e.currentTarget.style.background='rgba(1,151,166,0.06)'}}
                  onMouseLeave={e=>{e.currentTarget.style.background='#fff'}}>
                  <ShoppingCart style={{ width:17, height:17, flexShrink:0 }} />
                  <span>Add to Cart</span>
                </button>
                <button onClick={doBuy}
                  style={{ flex:1, height:48, background:'linear-gradient(135deg,#0197a6,#017d89)', color:'#fff', fontWeight:800, borderRadius:16, border:'none', cursor:'pointer', fontSize:14, letterSpacing:'0.02em', boxShadow:'0 4px 16px rgba(1,151,166,0.35)', transition:'all 0.15s' }}
                  onMouseEnter={e=>{e.currentTarget.style.background='linear-gradient(135deg,#017d89,#015f6a)'}}
                  onMouseLeave={e=>{e.currentTarget.style.background='linear-gradient(135deg,#0197a6,#017d89)'}}>
                  Buy Now →
                </button>
              </div>

              {/* Trust strip */}
              <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:16, fontSize:11, color:'#9CA3AF' }}>
                <span style={{ display:'flex', alignItems:'center', gap:4 }}><Shield style={{width:12,height:12}} />100% Authentic</span>
                <span style={{ color:'#D1D5DB' }}>|</span>
                <span style={{ display:'flex', alignItems:'center', gap:4 }}><RotateCcw style={{width:12,height:12}} />7-day Returns</span>
                <span style={{ color:'#D1D5DB' }}>|</span>
                <span style={{ display:'flex', alignItems:'center', gap:4 }}><Truck style={{width:12,height:12}} />Fast Delivery</span>
              </div>
            </div>

            {/* Attribute badges */}
            {activeAttrs.length > 0 && (
              <div style={{ display:'flex', gap:8, overflowX:'auto', paddingBottom:4 }} className="scrollbar-hide">
                {activeAttrs.map(a => (
                  <div key={a.key} style={{ flexShrink:0, display:'flex', alignItems:'center', gap:6, fontSize:11, fontWeight:700, background:a.bg, color:a.color, border:`1px solid ${a.color}30`, padding:'6px 12px', borderRadius:20, whiteSpace:'nowrap' }}>
                    <span>{a.icon}</span>{a.label}
                  </div>
                ))}
              </div>
            )}

            {/* Skin concerns */}
            {skinConcerns.length > 0 && (
              <div>
                <p style={{ fontSize:11, fontWeight:800, color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:8 }}>Targets These Concerns</p>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {skinConcerns.map((c,i) => {
                    const concernColors = ['#EDE9FE','#E0F2FE','#FCE7F3','#D1FAE5','#FEF3C7','#FFE4E6']
                    const textColors    = ['#6D28D9','#0369A1','#BE185D','#065F46','#92400E','#9F1239']
                    return (
                      <span key={i} style={{ fontSize:12, fontWeight:600, background:concernColors[i%6], color:textColors[i%6], padding:'6px 14px', borderRadius:20, border:`1px solid ${textColors[i%6]}20` }}>
                        {c}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Key benefits quick list */}
            {keyBenefits.length > 0 && (
              <div style={{ background:'linear-gradient(135deg,rgba(1,151,166,0.06),rgba(1,151,166,0.02))', border:'1px solid rgba(1,151,166,0.15)', borderRadius:20, padding:16 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:12 }}>
                  <Zap style={{ width:16, height:16, color:'#0197a6' }} />
                  <span style={{ fontSize:11, fontWeight:800, color:'#0197a6', textTransform:'uppercase', letterSpacing:'0.08em' }}>Why You'll Love It</span>
                </div>
                <ul style={{ listStyle:'none', padding:0, margin:0, display:'flex', flexDirection:'column', gap:8 }}>
                  {keyBenefits.slice(0,5).map((b,i) => {
                    const bColors = ['#10B981','#8B5CF6','#F59E0B','#EF4444','#3B82F6']
                    return (
                      <li key={i} style={{ display:'flex', alignItems:'flex-start', gap:10 }}>
                        <div style={{ width:20, height:20, borderRadius:'50%', background:bColors[i%5]+'20', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, marginTop:1 }}>
                          <CheckCircle2 style={{ width:12, height:12, color:bColors[i%5] }} />
                        </div>
                        <span style={{ fontSize:13, color:'#374151', lineHeight:1.5 }}>{b}</span>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

          </div>
        </div>

        {/* ══════════════════════════════════════════════════════
            BENEFITS SECTION — teal-tinted background band
        ══════════════════════════════════════════════════════ */}
        {keyBenefits.length > 0 && (
          <section style={{ background:'linear-gradient(135deg,#F0FDFA,#ECFDF5)', borderRadius:28, padding:'28px 24px', marginBottom:24 }}>
            <ColorSectionHeader
              emoji="⚡" title="All Benefits" sub="Complete list of what this product does for your skin"
              titleColor="#065F46" subColor="#6EE7B7" bg="#D1FAE5"
            />
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(min(100%,260px),1fr))', gap:12 }}>
              {keyBenefits.map((b,i) => {
                const cards=[
                  {bg:'#ECFDF5',border:'#A7F3D0',icon:'#059669',text:'#065F46'},
                  {bg:'#EFF6FF',border:'#BFDBFE',icon:'#2563EB',text:'#1E40AF'},
                  {bg:'#F5F3FF',border:'#DDD6FE',icon:'#7C3AED',text:'#4C1D95'},
                  {bg:'#FFFBEB',border:'#FDE68A',icon:'#D97706',text:'#78350F'},
                  {bg:'#FFF1F2',border:'#FECDD3',icon:'#E11D48',text:'#881337'},
                  {bg:'#F0FDFA',border:'#99F6E4',icon:'#0D9488',text:'#134E4A'},
                ]
                const c = cards[i%6]
                return (
                  <div key={i} style={{ display:'flex', alignItems:'flex-start', gap:12, background:c.bg, border:`1px solid ${c.border}`, borderRadius:16, padding:'12px 14px' }}>
                    <div style={{ width:32, height:32, background:'#fff', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>
                      <CheckCircle2 style={{ width:16, height:16, color:c.icon }} />
                    </div>
                    <span style={{ fontSize:13, fontWeight:600, color:c.text, lineHeight:1.5 }}>{b}</span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════
            INGREDIENTS SECTION — rich dark card bg
        ══════════════════════════════════════════════════════ */}
        {ingredients.length > 0 && (
          <section style={{ background:'linear-gradient(135deg,#0F2027,#203A43,#2C5364)', borderRadius:28, padding:'28px 20px', marginBottom:24 }}>
            <ColorSectionHeader
              emoji="🔬" title="Science-Backed Ingredients" sub="Every ingredient chosen with a purpose — explained simply"
              titleColor="#ffffff" subColor="rgba(255,255,255,0.6)" bg="rgba(255,255,255,0.12)"
              dark
            />

            {/* Mobile: swipe carousel */}
            <div className="md:hidden" style={{ margin:'0 -4px' }}>
              <Carousel plugins={[Autoplay({delay:3200,stopOnInteraction:true})]} opts={{loop:true}} style={{ padding:'0 4px' }}>
                <CarouselContent style={{ marginLeft:-12 }}>
                  {ingredients.map((ing,i) => (
                    <CarouselItem key={i} style={{ paddingLeft:12, flexBasis:'82vw', minWidth:0 }}>
                      <IngCard ing={ing} idx={i} />
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
            </div>

            {/* Desktop: grid */}
            <div className="hidden md:grid" style={{ gridTemplateColumns:'repeat(3,1fr)', gap:14 }}>
              {ingredients.map((ing,i) => <IngCard key={i} ing={ing} idx={i} />)}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════════════════════
            HOW TO USE — warm amber background
        ══════════════════════════════════════════════════════ */}
        {howToUse.length > 0 && (
          <section style={{ background:'linear-gradient(135deg,#FFFBEB,#FEF3C7)', borderRadius:28, padding:'28px 24px', marginBottom:24 }}>
            <ColorSectionHeader
              emoji="✋" title="Your Daily Ritual" sub="Follow these steps for best results"
              titleColor="#78350F" subColor="#D97706" bg="#FDE68A"
            />
            <div style={{ position:'relative' }}>
              {/* Connecting line */}
              <div style={{ position:'absolute', left:22, top:22, bottom:22, width:2, background:'linear-gradient(to bottom,#F59E0B,rgba(245,158,11,0.15))', borderRadius:2 }} />
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                {howToUse.map((step,i) => (
                  <div key={i} style={{ display:'flex', gap:16, alignItems:'flex-start' }}>
                    <div style={{ width:44, height:44, borderRadius:'50%', background:'linear-gradient(135deg,#F59E0B,#D97706)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:900, flexShrink:0, zIndex:1, boxShadow:'0 4px 12px rgba(245,158,11,0.4)', outline:'3px solid #FFFBEB' }}>
                      {step.step||i+1}
                    </div>
                    <div style={{ flex:1, background:'#fff', borderRadius:18, padding:'14px 18px', boxShadow:'0 2px 8px rgba(0,0,0,0.06)', border:'1px solid rgba(245,158,11,0.15)', marginTop:2 }}>
                      <p style={{ fontSize:13, color:'#374151', lineHeight:1.6, margin:0 }}>{step.instruction}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ══ ABOUT + FAQs ══ */}
        {(longDesc || faqs.length > 0) && (
          <section style={{ marginBottom:24 }}>
            <Accordion type="single" collapsible className="space-y-3">
              {longDesc && (
                <AccordionItem value="about" className="border-2 border-gray-100 rounded-2xl overflow-hidden">
                  <AccordionTrigger className="hover:no-underline px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div style={{ width:36, height:36, borderRadius:12, background:'rgba(1,151,166,0.1)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <Info style={{ width:18, height:18, color:'#0197a6' }} />
                      </div>
                      <span style={{ fontWeight:700, fontSize:15, color:'#111827' }}>About This Product</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-5 pb-5 text-sm text-gray-600 leading-relaxed">{longDesc}</AccordionContent>
                </AccordionItem>
              )}
              {faqs.length > 0 && (
                <AccordionItem value="faqs" className="border-2 border-gray-100 rounded-2xl overflow-hidden">
                  <AccordionTrigger className="hover:no-underline px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div style={{ width:36, height:36, borderRadius:12, background:'#F5F3FF', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <HelpCircle style={{ width:18, height:18, color:'#7C3AED' }} />
                      </div>
                      <span style={{ fontWeight:700, fontSize:15, color:'#111827' }}>Frequently Asked Questions</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-5 pb-3">
                    <Accordion type="single" collapsible className="space-y-0.5">
                      {faqs.map((faq,i) => (
                        <AccordionItem key={i} value={`faq-${i}`} className="border-none border-b border-gray-100 last:border-0">
                          <AccordionTrigger className="text-left text-sm font-semibold text-gray-800 hover:no-underline py-3">{faq.question}</AccordionTrigger>
                          <AccordionContent className="text-sm text-gray-500 pb-3">{faq.answer}</AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </section>
        )}

        {/* ══ REVIEWS ══ */}
        <div id="customer-reviews" className="scroll-mt-20">
          <CustomerReviews productId={product._id} productName={product.name} productImage={images?.[0]} />
        </div>

      </div>

      <FrequentlyBoughtTogether products={fbt} />
      <ProductPoster />

      {/* ══════════════════════════════════════════════════════
          MOBILE STICKY FOOTER — ALWAYS VISIBLE
          Safe sizing: calculated for 320px+ screens
      ══════════════════════════════════════════════════════ */}
      <div
        className="md:hidden"
        style={{ position:'fixed', bottom:0, left:0, right:0, zIndex:50, paddingBottom:'env(safe-area-inset-bottom,0px)' }}
      >
        <div style={{ background:'rgba(255,255,255,0.97)', backdropFilter:'blur(12px)', borderTop:'1px solid #E5E7EB', boxShadow:'0 -6px 24px rgba(0,0,0,0.10)' }}>

          {/* Name + price strip */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 16px 6px', borderBottom:'1px solid #F3F4F6' }}>
            <span style={{ fontSize:12, fontWeight:600, color:'#374151', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1, marginRight:12, minWidth:0 }}>{product.name}</span>
            <div style={{ display:'flex', alignItems:'center', gap:6, flexShrink:0 }}>
              <span style={{ fontSize:15, fontWeight:900, color:'#111827' }}>₹{curPrice}</span>
              {origPrice > curPrice && <span style={{ fontSize:11, color:'#9CA3AF', textDecoration:'line-through' }}>₹{origPrice}</span>}
              {discount && <span style={{ fontSize:10, fontWeight:700, color:'#059669', background:'#D1FAE5', padding:'2px 6px', borderRadius:8 }}>{discount}%</span>}
            </div>
          </div>

          {/* Buttons row */}
          <div style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 14px 12px' }}>
            {/* Compact qty */}
            <Qty val={qty} set={setQty} size="sm" />

            {/* Add to Cart */}
            <button onClick={doAdd}
              style={{ flex:1, height:44, border:'2px solid #0197a6', color:'#0197a6', fontWeight:700, borderRadius:14, background:'#fff', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:6, fontSize:13, minWidth:0 }}>
              <ShoppingCart style={{ width:15, height:15, flexShrink:0 }} />
              <span style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>Add to Cart</span>
            </button>

            {/* Buy Now */}
            <button onClick={doBuy}
              style={{ flex:1, height:44, background:'linear-gradient(135deg,#0197a6,#017d89)', color:'#fff', fontWeight:800, borderRadius:14, border:'none', cursor:'pointer', fontSize:13, letterSpacing:'0.02em', boxShadow:'0 3px 12px rgba(1,151,166,0.35)', minWidth:0, whiteSpace:'nowrap' }}>
              Buy Now →
            </button>
          </div>
        </div>
      </div>

      {/* ══ DESKTOP STICKY CARD ══ */}
      <div className={cn(
        'hidden md:block fixed top-20 right-6 z-40 w-72 transition-all duration-300',
        deskSticky ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
      )}>
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
          <div style={{ background:'linear-gradient(135deg,rgba(1,151,166,0.08),rgba(1,151,166,0.03))', padding:'14px 16px', borderBottom:'1px solid #F3F4F6' }}>
            <p className="text-sm font-bold text-gray-900 line-clamp-1">{product.name}</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-extrabold text-gray-900">₹{curPrice}</span>
              {origPrice > curPrice && <span className="text-sm text-gray-400 line-through">₹{origPrice}</span>}
              {discount && <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{discount}% off</span>}
            </div>
            {savings && <p className="text-xs font-semibold text-emerald-600 mt-0.5">You save ₹{savings}</p>}
          </div>
          <div className="p-3 flex flex-col gap-2">
            <Qty val={qty} set={setQty} size="sm" />
            <button onClick={doAdd} className="w-full h-10 border-2 border-[#0197a6] text-[#0197a6] font-bold rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-[#0197a6]/5 transition-all">
              <ShoppingCart className="w-4 h-4" /> Add to Cart
            </button>
            <button onClick={doBuy} className="w-full h-10 font-bold rounded-xl text-sm text-white transition-all shadow-md shadow-teal-200/60"
              style={{ background:'linear-gradient(135deg,#0197a6,#017d89)' }}>
              Buy Now →
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}

/* ─── Colored Section Header ─────────────────────────────── */
function ColorSectionHeader({ emoji, title, sub, titleColor='#111827', subColor='#6B7280', bg='#F3F4F6', dark=false }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:20 }}>
      <div style={{ width:48, height:48, borderRadius:16, background:bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0, boxShadow: dark ? '0 2px 8px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.08)' }}>
        {emoji}
      </div>
      <div>
        <h2 style={{ fontSize:'clamp(17px,4vw,22px)', fontWeight:900, color:titleColor, margin:0, lineHeight:1.2 }}>{title}</h2>
        {sub && <p style={{ fontSize:12, color:subColor, margin:'3px 0 0', lineHeight:1.4 }}>{sub}</p>}
      </div>
    </div>
  )
}

/* ─── Ingredient Card ────────────────────────────────────── */
function IngCard({ ing, idx = 0 }) {
  const p    = ING_PAL[idx % ING_PAL.length]
  const icon = ingEmoji(ing.name)
  return (
    <div style={{ background:`linear-gradient(135deg,${p.from},${p.to})`, border:`1px solid ${p.border}`, borderRadius:20, padding:16, display:'flex', flexDirection:'column', gap:12, height:'100%', boxSizing:'border-box' }}>

      {/* Top row: emoji + name + concentration + featured star */}
      <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
        <div style={{ width:52, height:52, background:'rgba(255,255,255,0.8)', borderRadius:16, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, flexShrink:0, boxShadow:'0 2px 8px rgba(0,0,0,0.08)', border:'1px solid rgba(255,255,255,0.9)' }}>
          {icon}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:6 }}>
            <h3 style={{ fontSize:14, fontWeight:800, color:p.text, lineHeight:1.3, margin:0, wordBreak:'break-word' }}>{ing.name}</h3>
            {ing.featured && (
              <div style={{ width:26, height:26, background:'rgba(245,158,11,0.15)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                <Sparkles style={{ width:13, height:13, color:'#D97706' }} />
              </div>
            )}
          </div>
          {ing.concentration && (
            <span style={{ display:'inline-block', fontSize:10, fontWeight:800, color:'#fff', background:p.dot, padding:'2px 8px', borderRadius:20, marginTop:4 }}>
              {ing.concentration}
            </span>
          )}
        </div>
      </div>

      {/* Purpose text */}
      <p style={{ fontSize:12, color:'#374151', lineHeight:1.65, margin:0, flex:1 }}>{ing.purpose}</p>

      {/* Hero badge */}
      {ing.featured && (
        <div style={{ paddingTop:10, borderTop:'1px solid rgba(255,255,255,0.6)' }}>
          <span style={{ fontSize:10, fontWeight:800, color:'#92400E', textTransform:'uppercase', letterSpacing:'0.06em' }}>⭐ Hero Ingredient</span>
        </div>
      )}
    </div>
  )
}

export default ProductDetails
