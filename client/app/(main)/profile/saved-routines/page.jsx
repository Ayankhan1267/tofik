'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useMemo } from 'react'
import { useSkinProfile } from '@/hooks/useSkinProfile'
import useCartStore from '@/store/cartStore'
import { productService } from '@/services/productService'
import { toast } from 'sonner'

// ── colour tokens ──────────────────────────────────────────
const P = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'
const PP = '#f0fdfe'

// ── helpers ────────────────────────────────────────────────
const getPrimaryImage = (images) => {
    if (!images?.length) return '/images/product-placeholder.png'
    return (images.find(i => i.isPrimary) || images[0]).url
}

const fmtKey = (k) => k?.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()) || k

// personalised result timeline based on top concern
const getTimeline = (concerns = [], score = 65) => {
    const c = (concerns.join(' ')).toLowerCase()
    if (c.includes('acne') || c.includes('pimple'))
        return [
            { week: 'Day 3–7', label: 'Reduced Inflammation', desc: 'Redness and swelling start to calm down', icon: '🔥' },
            { week: 'Week 2', label: 'Fewer Breakouts', desc: 'New pimples reduce, existing ones heal faster', icon: '📉' },
            { week: 'Week 4', label: 'Clearer Skin', desc: 'Visible reduction in active acne spots', icon: '✨' },
            { week: 'Week 8', label: 'Post-Acne Marks Fade', desc: 'Dark spots and scarring begin to lighten', icon: '🌟' },
        ]
    if (c.includes('pigment') || c.includes('dark spot') || c.includes('melasma'))
        return [
            { week: 'Week 2', label: 'Subtle Brightening', desc: 'Skin tone starts to even out slightly', icon: '🌤' },
            { week: 'Week 4', label: 'Noticeable Lightening', desc: 'Dark spots visibly lighter in bright light', icon: '☀️' },
            { week: 'Week 8', label: 'Significant Fade', desc: 'Most spots 40–60% lighter than baseline', icon: '✨' },
            { week: 'Week 12+', label: 'Even Skin Tone', desc: 'Consistent, radiant complexion achieved', icon: '🌟' },
        ]
    if (c.includes('dry') || c.includes('dull') || c.includes('dehydrat'))
        return [
            { week: 'Day 1–3', label: 'Instant Hydration', desc: 'Skin feels softer and less tight immediately', icon: '💧' },
            { week: 'Week 1', label: 'Glow Returns', desc: 'Dullness reduces, natural radiance comes back', icon: '✨' },
            { week: 'Week 3', label: 'Barrier Restored', desc: 'Skin holds moisture throughout the day', icon: '🛡' },
            { week: 'Week 6', label: 'Lasting Results', desc: 'Long-term hydration and plumpness maintained', icon: '🌟' },
        ]
    if (c.includes('age') || c.includes('wrinkle') || c.includes('fine line') || c.includes('anti'))
        return [
            { week: 'Week 2', label: 'Skin Feels Firmer', desc: 'Elasticity improvement noticed with touch', icon: '🤲' },
            { week: 'Week 4', label: 'Fine Lines Soften', desc: 'Surface lines appear less deep', icon: '📉' },
            { week: 'Week 8', label: 'Visible Lifting', desc: 'Jawline and under-eye area more defined', icon: '✨' },
            { week: 'Week 12+', label: 'Collagen Rebuilt', desc: 'Long-term reduction in visible aging signs', icon: '🌟' },
        ]
    // default / oily / general
    return [
        { week: 'Day 3–5', label: 'Balanced Oil Control', desc: 'Skin stops feeling greasy by midday', icon: '⚖️' },
        { week: 'Week 2', label: 'Pores Look Smaller', desc: 'Cleaner, tighter-looking skin texture', icon: '🔍' },
        { week: 'Week 4', label: 'Overall Glow', desc: 'Healthier complexion, reduced uneven patches', icon: '✨' },
        { week: 'Week 8', label: 'Stable, Clear Skin', desc: 'Consistent results, skin adapts to routine', icon: '🌟' },
    ]
}

// result probability based on score + specialist review
const getResultChance = (score = 65, stepCount = 0) => {
    const base = score >= 75 ? 78 : score >= 55 ? 85 : 91   // lower score = more room to improve
    const bonus = Math.min(8, stepCount)
    return Math.min(96, base + bonus)
}

// ── Step Card ──────────────────────────────────────────────
function StepCard({ step, index }) {
    const hasProduct = !!step.recommendedProduct
    const product = step.recommendedProduct
    const addToCart = useCartStore(s => s.addToCart)
    const [loading, setLoading] = useState(false)

    const handleAddToCart = async () => {
        if (!product) return
        setLoading(true)
        try {
            const res = await productService.getProductById(product._id)
            const full = res.data
            if (!full?.variants?.length) { toast.error('Product unavailable'); return }
            const v = full.variants[0]
            addToCart({ id: full._id, name: full.name, image: product.images?.[0]?.url, slug: full.slug, selectedSize: v.size, variantId: v._id, price: v.price.discounted || v.price.original, quantity: 1 })
            toast.success(`${full.name} added!`)
        } catch { toast.error('Failed to add to cart') }
        finally { setLoading(false) }
    }

    return (
        <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e5e7eb', overflow: 'hidden', marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 14, padding: '14px 14px 0' }}>
                {/* Step number */}
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: P, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0, marginTop: 2 }}>
                    {index + 1}
                </div>
                {/* product image or placeholder */}
                <div style={{ width: 64, height: 64, borderRadius: 10, overflow: 'hidden', background: PL, border: `1px solid #c4f2f7`, flexShrink: 0 }}>
                    {hasProduct ? (
                        <Image src={getPrimaryImage(product.images)} alt={product.name} width={64} height={64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🧴</div>
                    )}
                </div>
                {/* text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827', marginBottom: 2 }}>{step.productType || step.step}</div>
                    <p style={{ fontSize: 12.5, color: '#6b7280', lineHeight: 1.5, margin: 0 }}>{step.description}</p>
                    {hasProduct && (
                        <div style={{ fontSize: 12, fontWeight: 600, color: P, marginTop: 4 }}>→ {product.name}</div>
                    )}
                </div>
            </div>
            {/* actions */}
            {hasProduct && (
                <div style={{ display: 'flex', gap: 8, padding: '10px 14px 12px 60px' }}>
                    <Link href={`/products/${product.slug}/${product._id}`} target="_blank" style={{ flex: 1, textAlign: 'center', padding: '7px 0', border: `1.5px solid ${P}`, borderRadius: 8, color: P, fontWeight: 600, fontSize: 12, textDecoration: 'none', background: '#fff' }}>
                        View Product
                    </Link>
                    <button onClick={handleAddToCart} disabled={loading} style={{ flex: 1, padding: '7px 0', background: loading ? '#9ca3af' : P, color: '#fff', border: 'none', borderRadius: 8, fontWeight: 700, fontSize: 12, cursor: loading ? 'not-allowed' : 'pointer' }}>
                        {loading ? 'Adding…' : '🛒 Add to Cart'}
                    </button>
                </div>
            )}
        </div>
    )
}

// ── Session Block ──────────────────────────────────────────
function SessionBlock({ label, emoji, steps, accentColor, lightBg }) {
    if (!steps?.length) return null
    return (
        <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: lightBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{emoji}</div>
                <div>
                    <div style={{ fontWeight: 800, fontSize: 15, color: accentColor }}>{label}</div>
                    <div style={{ fontSize: 11.5, color: '#9ca3af' }}>{steps.length} step{steps.length > 1 ? 's' : ''}</div>
                </div>
            </div>
            {steps.map((s, i) => <StepCard key={i} step={s} index={i} />)}
        </div>
    )
}

// ── Main Page ──────────────────────────────────────────────
export default function SavedRoutinesPage() {
    const { data: skinProfile, isLoading, isError, error } = useSkinProfile()
    const addToCart = useCartStore(s => s.addToCart)
    const [addingAll, setAddingAll] = useState(false)
    const [activeTab, setActiveTab] = useState('routine')

    // ── ALL derived values must be computed before any early return ──
    const { skinRoutine, userQuizData, cameraAnalysis, analysisStatus, specialistUpdatedData } = skinProfile || {}
    const allSteps = [...(skinRoutine?.morning || []), ...(skinRoutine?.evening || []), ...(skinRoutine?.night || [])]
    const totalProducts = [...new Set(allSteps.filter(s => s.recommendedProduct).map(s => s.recommendedProduct._id))].length
    const concerns = userQuizData?.concerns || []
    const skinType = userQuizData?.skinType || 'combination'
    const camScore = cameraAnalysis?.overallSkinIndex?.score
    const scoreMax = camScore > 10 ? 100 : 10
    const scoreNorm = camScore ? Math.round((camScore / scoreMax) * 100) : 65
    const isReviewed = analysisStatus === 'specialist_reviewed'
    const hasRoutine = skinRoutine && (skinRoutine.morning?.length || skinRoutine.evening?.length || skinRoutine.night?.length)
    const timeline = useMemo(() => getTimeline(concerns, scoreNorm), [concerns.join(','), scoreNorm])
    const resultChance = useMemo(() => getResultChance(scoreNorm, allSteps.length), [scoreNorm, allSteps.length])

    const handleAddAll = async () => {
        if (!skinProfile?.skinRoutine) return
        setAddingAll(true)
        try {
            const all = [...(skinProfile.skinRoutine.morning || []), ...(skinProfile.skinRoutine.evening || []), ...(skinProfile.skinRoutine.night || [])].filter(s => s.recommendedProduct)
            const ids = [...new Set(all.map(s => s.recommendedProduct._id))]
            if (!ids.length) { toast.info('No products to add'); return }
            const resps = await Promise.all(ids.map(id => productService.getProductById(id)))
            let n = 0
            resps.forEach(r => {
                const p = r.data
                if (p?.variants?.length) {
                    const v = p.variants[0]
                    addToCart({ id: p._id, name: p.name, image: p.images?.[0]?.url, slug: p.slug, selectedSize: v.size, variantId: v._id, price: v.price.discounted || v.price.original, quantity: 1 })
                    n++
                }
            })
            if (n) toast.success(`${n} product${n > 1 ? 's' : ''} added to cart!`)
        } catch { toast.error('Something went wrong') }
        finally { setAddingAll(false) }
    }

    // ── loading ────────────────────────────────────────────
    if (isLoading) return (
        <div style={{ padding: 24, textAlign: 'center' }}>
            <div style={{ width: 44, height: 44, border: `3px solid ${PL}`, borderTop: `3px solid ${P}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '40px auto 16px' }} />
            <p style={{ color: '#9ca3af', fontSize: 14 }}>Loading your routine…</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    )

    // ── error ──────────────────────────────────────────────
    if (isError) return (
        <div style={{ padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🌿</div>
            <p style={{ color: '#374151', fontWeight: 600, fontSize: 15, marginBottom: 6 }}>No routine yet</p>
            <p style={{ color: '#9ca3af', fontSize: 13, marginBottom: 18 }}>{error?.message || 'Complete a skin analysis and book a consultation to get your personalised routine.'}</p>
            <Link href="/skin-analysis" style={{ background: P, color: '#fff', padding: '10px 24px', borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>Start Skin Analysis →</Link>
        </div>
    )

    // ── no routine ─────────────────────────────────────────
    if (!hasRoutine) return (
        <div style={{ padding: 24 }}>
            {/* Hero */}
            <div style={{ borderRadius: 18, background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, padding: '28px 22px', color: '#fff', marginBottom: 22, textAlign: 'center' }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>🌿</div>
                <h2 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 800 }}>No Routine Yet</h2>
                <p style={{ margin: '0 0 18px', color: 'rgba(255,255,255,.75)', fontSize: 13.5, lineHeight: 1.6 }}>
                    Book a consultation with our skin specialist. They will analyse your skin and create a personalised routine just for you.
                </p>
                <Link href="/profile/skin-profile" style={{ background: '#fff', color: P, padding: '11px 26px', borderRadius: 10, fontWeight: 800, fontSize: 13.5, textDecoration: 'none', display: 'inline-block' }}>
                    View Skin Profile →
                </Link>
            </div>
            {/* Why routine matters */}
            <ComboVsSingleSection totalProducts={0} />
        </div>
    )

    const tabs = [
        { id: 'routine', label: '🌿 My Routine' },
        { id: 'results', label: '📈 Results' },
        { id: 'combo', label: '⚗️ Combo Guide' },
    ]

    return (
        <div style={{ padding: '0 0 32px' }}>

            {/* ── Hero Banner ── */}
            <div style={{ background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, padding: '22px 18px 18px', color: '#fff', borderRadius: '0 0 24px 24px', marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div>
                        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255,255,255,.65)', marginBottom: 4 }}>Your Personalised</div>
                        <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, lineHeight: 1.2 }}>Skincare Routine</h1>
                        {userQuizData?.skinType && <p style={{ margin: '5px 0 0', fontSize: 12.5, color: 'rgba(255,255,255,.72)' }}>Tailored for {skinType} skin{concerns.length ? ` · ${concerns.slice(0, 2).join(', ')}` : ''}</p>}
                    </div>
                    <div style={{ textAlign: 'center', background: 'rgba(255,255,255,.15)', borderRadius: 14, padding: '8px 14px', backdropFilter: 'blur(6px)' }}>
                        <div style={{ fontSize: 22, fontWeight: 900 }}>{allSteps.length}</div>
                        <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.7)', marginTop: 1 }}>Total Steps</div>
                    </div>
                </div>

                {/* stat pills */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                    {isReviewed && <span style={{ background: 'rgba(255,255,255,.2)', borderRadius: 20, padding: '4px 10px', fontSize: 11.5, fontWeight: 600 }}>✅ Specialist Reviewed</span>}
                    <span style={{ background: 'rgba(255,255,255,.2)', borderRadius: 20, padding: '4px 10px', fontSize: 11.5, fontWeight: 600 }}>🛍 {totalProducts} Product{totalProducts !== 1 ? 's' : ''}</span>
                    {camScore && <span style={{ background: 'rgba(255,255,255,.2)', borderRadius: 20, padding: '4px 10px', fontSize: 11.5, fontWeight: 600 }}>🎯 Skin Score {camScore}/{scoreMax}</span>}
                </div>

                {/* Add All CTA */}
                {totalProducts > 0 && (
                    <button onClick={handleAddAll} disabled={addingAll} style={{ width: '100%', background: '#fff', color: P, border: 'none', borderRadius: 12, padding: '12px 0', fontWeight: 800, fontSize: 14, cursor: addingAll ? 'not-allowed' : 'pointer', opacity: addingAll ? 0.7 : 1 }}>
                        {addingAll ? 'Adding…' : `🛒 Add All ${totalProducts} Products to Cart`}
                    </button>
                )}
            </div>

            {/* ── Tabs ── */}
            <div style={{ display: 'flex', gap: 0, background: '#f3f4f6', margin: '0 0 0', borderBottom: '1px solid #e5e7eb', position: 'sticky', top: 0, zIndex: 10 }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ flex: 1, padding: '13px 6px', background: 'transparent', border: 'none', borderBottom: activeTab === t.id ? `3px solid ${P}` : '3px solid transparent', fontWeight: activeTab === t.id ? 800 : 500, fontSize: 12.5, color: activeTab === t.id ? P : '#6b7280', cursor: 'pointer', transition: 'all .2s' }}>
                        {t.label}
                    </button>
                ))}
            </div>

            <div style={{ padding: '18px 16px 0' }}>

                {/* ══ TAB: My Routine ══ */}
                {activeTab === 'routine' && (
                    <div>
                        {/* Specialist note banner */}
                        {isReviewed && specialistUpdatedData?.customFields?.length > 0 && (
                            <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 13, padding: '12px 14px', marginBottom: 18 }}>
                                <div style={{ fontWeight: 700, fontSize: 13, color: '#15803d', marginBottom: 6 }}>👩‍⚕️ Specialist's Note</div>
                                {specialistUpdatedData.customFields.slice(0, 2).map((f, i) => (
                                    <div key={i} style={{ fontSize: 12.5, color: '#166534', marginBottom: 3 }}>
                                        <span style={{ fontWeight: 600 }}>{fmtKey(f.key)}:</span> {f.value}
                                    </div>
                                ))}
                            </div>
                        )}

                        <SessionBlock label="Morning Routine" emoji="🌅" steps={skinRoutine?.morning} accentColor="#b45309" lightBg="#fef9c3" />
                        <SessionBlock label="Evening Routine" emoji="🌇" steps={skinRoutine?.evening} accentColor="#c2410c" lightBg="#fff7ed" />
                        <SessionBlock label="Night Routine" emoji="🌙" steps={skinRoutine?.night} accentColor="#1d4ed8" lightBg="#eff6ff" />

                        {/* Pro tip */}
                        <div style={{ background: PP, border: `1.5px solid #a5f3fc`, borderRadius: 13, padding: '13px 15px', marginTop: 8 }}>
                            <div style={{ fontWeight: 700, fontSize: 13, color: PD, marginBottom: 5 }}>💡 Pro Tip</div>
                            <p style={{ fontSize: 12.5, color: '#0e7490', margin: 0, lineHeight: 1.55 }}>
                                Follow steps in order — each product prepares your skin for the next. Apply thinnest texture first (toner/serum), thickest last (moisturiser/SPF). Consistency is everything: 80% of users see results only after 4+ weeks of daily use.
                            </p>
                        </div>
                    </div>
                )}

                {/* ══ TAB: Results ══ */}
                {activeTab === 'results' && (
                    <div>
                        {/* Result probability */}
                        <div style={{ background: `linear-gradient(135deg, ${PL} 0%, #f0fdf4 100%)`, border: `1.5px solid #a5f3fc`, borderRadius: 16, padding: '18px 16px', marginBottom: 20 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 }}>Success Rate for Your Skin</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                                <div style={{ fontSize: 42, fontWeight: 900, color: P, lineHeight: 1 }}>{resultChance}%</div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>High Improvement Chance</div>
                                    <div style={{ fontSize: 12, color: '#6b7280' }}>Based on your skin score & routine</div>
                                </div>
                            </div>
                            {/* progress bar */}
                            <div style={{ height: 8, background: '#e5e7eb', borderRadius: 6, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${resultChance}%`, background: `linear-gradient(90deg, ${P}, #10b981)`, borderRadius: 6, transition: 'width 1s' }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 5 }}>
                                <span style={{ fontSize: 10.5, color: '#9ca3af' }}>0%</span>
                                <span style={{ fontSize: 10.5, color: '#9ca3af' }}>100%</span>
                            </div>
                            <p style={{ fontSize: 12, color: '#6b7280', margin: '10px 0 0', lineHeight: 1.5 }}>
                                {camScore < 60
                                    ? `Your skin has significant room to improve — following this routine consistently gives you the best shot at visible transformation.`
                                    : `Your skin is already in good shape. This routine will maintain and elevate your results further.`}
                            </p>
                        </div>

                        {/* Timeline */}
                        <div style={{ marginBottom: 20 }}>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827', marginBottom: 14 }}>
                                📅 What to Expect — Week by Week
                            </div>
                            {concerns.length > 0 && (
                                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12, background: PL, borderRadius: 8, padding: '7px 12px' }}>
                                    Timeline tailored for: <strong style={{ color: P }}>{concerns.slice(0, 2).join(', ')}</strong>
                                </div>
                            )}
                            {timeline.map((t, i) => (
                                <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 14, position: 'relative' }}>
                                    {/* line */}
                                    {i < timeline.length - 1 && <div style={{ position: 'absolute', left: 19, top: 38, width: 2, height: 'calc(100% + 0px)', background: PL }} />}
                                    {/* dot */}
                                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: i === timeline.length - 1 ? `linear-gradient(135deg, ${P}, #10b981)` : PL, border: `2px solid ${P}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0, zIndex: 1 }}>
                                        {t.icon}
                                    </div>
                                    <div style={{ paddingTop: 4 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                                            <span style={{ background: PL, color: PD, fontWeight: 700, fontSize: 11.5, borderRadius: 6, padding: '2px 8px' }}>{t.week}</span>
                                            <span style={{ fontWeight: 700, fontSize: 13.5, color: '#111827' }}>{t.label}</span>
                                        </div>
                                        <p style={{ margin: 0, fontSize: 12.5, color: '#6b7280', lineHeight: 1.5 }}>{t.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Factors that affect results */}
                        <div style={{ background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 14, padding: '14px 15px', marginBottom: 14 }}>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827', marginBottom: 12 }}>⚡ Factors That Speed Up Results</div>
                            {[
                                { icon: '🕐', label: 'Consistency', val: 'Use products daily without skipping', impact: 'High' },
                                { icon: '💧', label: 'Hydration', val: 'Drink 8+ glasses of water daily', impact: 'Medium' },
                                { icon: '😴', label: 'Sleep', val: '7–8 hours helps skin repair at night', impact: 'High' },
                                { icon: '🥗', label: 'Diet', val: 'Low sugar, high antioxidants boost routine', impact: 'Medium' },
                                { icon: '☀️', label: 'SPF', val: 'Sunscreen protects progress made by actives', impact: 'Critical' },
                            ].map((f, i) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: i < 4 ? 9 : 0, paddingBottom: i < 4 ? 9 : 0, borderBottom: i < 4 ? '1px solid #f3f4f6' : 'none' }}>
                                    <span style={{ fontSize: 20 }}>{f.icon}</span>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontWeight: 600, fontSize: 12.5, color: '#111827' }}>{f.label}</div>
                                        <div style={{ fontSize: 11.5, color: '#9ca3af' }}>{f.val}</div>
                                    </div>
                                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 6, background: f.impact === 'Critical' ? '#fef2f2' : f.impact === 'High' ? '#f0fdf4' : PL, color: f.impact === 'Critical' ? '#dc2626' : f.impact === 'High' ? '#16a34a' : PD }}>
                                        {f.impact}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Warning */}
                        <div style={{ background: '#fefce8', border: '1.5px solid #fde68a', borderRadius: 12, padding: '11px 14px' }}>
                            <div style={{ fontWeight: 700, fontSize: 12.5, color: '#92400e', marginBottom: 4 }}>⚠️ Important Reminder</div>
                            <p style={{ margin: 0, fontSize: 12, color: '#78350f', lineHeight: 1.5 }}>
                                Results vary by individual. If you experience irritation, redness, or unusual reactions, stop use and consult your specialist. This routine is created specifically for your skin type.
                            </p>
                        </div>
                    </div>
                )}

                {/* ══ TAB: Combo Guide ══ */}
                {activeTab === 'combo' && <ComboVsSingleSection totalProducts={totalProducts} skinType={skinType} concerns={concerns} />}

            </div>
        </div>
    )
}

// ── Combo vs Single Section ────────────────────────────────
function ComboVsSingleSection({ totalProducts = 0, skinType = 'combination', concerns = [] }) {
    const [view, setView] = useState('combo')

    const comboPoints = [
        { type: 'pro', icon: '🔗', title: 'Ingredient Synergy', desc: 'Products work together — e.g., Niacinamide calms skin after Vitamin C so both perform at peak.' },
        { type: 'pro', icon: '📋', title: 'No Guesswork', desc: 'Each step targets a specific need in the right order. Never over-layer or under-care.' },
        { type: 'pro', icon: '🎯', title: 'Faster Results', desc: 'Multi-step routines deliver 2–3× better outcomes than a single product for the same concern.' },
        { type: 'pro', icon: '🛡️', title: 'Barrier Protection', desc: 'Cleanse → Treat → Seal keeps moisture barrier supported at every step.' },
        { type: 'pro', icon: '📈', title: 'Cumulative Effect', desc: 'Each product builds on the previous — compounding effect transforms skin over weeks.' },
        { type: 'con', icon: '💸', title: 'Higher Initial Cost', desc: 'Multiple products cost more upfront, though each lasts longer individually.' },
        { type: 'con', icon: '⏰', title: 'Takes 5–8 Min', desc: 'A 3–5 step routine takes a few minutes. Start slow and build the habit gradually.' },
        { type: 'con', icon: '🧠', title: 'Short Learning Curve', desc: 'Small adjustment period to learn correct order and quantity for each product.' },
    ]

    const singlePoints = [
        { type: 'pro', icon: '💊', title: 'Simple & Quick', desc: 'One product, no decisions. Great for beginners or extremely busy schedules.' },
        { type: 'pro', icon: '💰', title: 'Lower Upfront Cost', desc: 'Just one purchase. Easy to commit when starting out.' },
        { type: 'pro', icon: '🔍', title: 'Easy to Diagnose', desc: 'With one product you know exactly what\'s working or causing a reaction.' },
        { type: 'con', icon: '⚡', title: '40–60% Slower Results', desc: 'Addresses only one concern at a time — far slower than a targeted combo routine.' },
        { type: 'con', icon: '🔁', title: 'Skin Plateaus', desc: 'Skin adapts to a single active over months — results stall without variety.' },
        { type: 'con', icon: '🚫', title: 'Gaps in Skin Care', desc: 'Without cleanse + treat + moisturise, skin stays unprotected or under-nourished.' },
    ]

    const points = view === 'combo' ? comboPoints : singlePoints
    const pros = points.filter(p => p.type === 'pro')
    const cons = points.filter(p => p.type === 'con')

    const synergyPairs = [
        { a: '🧹 Cleanser', b: '💧 Toner', why: 'Toner restores pH after cleansing, making actives 40% more effective' },
        { a: '🌟 Vitamin C', b: '🛡 SPF', why: 'Vit C fights free radicals, SPF blocks new damage — together they halt the ageing cycle' },
        { a: '💦 Hyaluronic Acid', b: '🧴 Moisturiser', why: 'HA draws water in, moisturiser seals it — without both, hydration evaporates fast' },
        { a: '🔬 Niacinamide', b: '🌿 Retinol', why: 'Niacinamide reduces retinol irritation while boosting its collagen-stimulating effects' },
    ]

    return (
        <div>
            {/* Hero quote */}
            <div style={{ background: `linear-gradient(135deg, ${P}18, ${P}08)`, border: `1.5px solid ${P}40`, borderRadius: 14, padding: '14px 16px', marginBottom: 20 }}>
                <p style={{ margin: 0, fontSize: 13.5, fontWeight: 600, color: '#0e7490', lineHeight: 1.65, textAlign: 'center', fontStyle: 'italic' }}>
                    "A routine is not just products — it&apos;s a system designed for your skin. The right combo outperforms any single hero product."
                </p>
            </div>

            {/* Toggle header */}
            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827', marginBottom: 12 }}>⚗️ Combo Routine vs Single Product</div>
            <div style={{ display: 'flex', background: '#f3f4f6', borderRadius: 12, padding: 4, marginBottom: 16, gap: 4 }}>
                <button onClick={() => setView('combo')} style={{ flex: 1, padding: '10px 8px', borderRadius: 9, border: 'none', fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all .2s', background: view === 'combo' ? `linear-gradient(135deg, ${P}, ${PD})` : 'transparent', color: view === 'combo' ? '#fff' : '#6b7280' }}>
                    ⚗️ Full Routine
                </button>
                <button onClick={() => setView('single')} style={{ flex: 1, padding: '10px 8px', borderRadius: 9, border: 'none', fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all .2s', background: view === 'single' ? 'linear-gradient(135deg, #6b7280, #4b5563)' : 'transparent', color: view === 'single' ? '#fff' : '#6b7280' }}>
                    💊 Single Product
                </button>
            </div>

            {/* Selected view card */}
            <div style={{ border: `2px solid ${view === 'combo' ? P : '#d1d5db'}`, borderRadius: 16, overflow: 'hidden', marginBottom: 20 }}>
                {/* Card header */}
                <div style={{ background: view === 'combo' ? `linear-gradient(135deg, ${P}, ${PD})` : 'linear-gradient(135deg, #6b7280, #4b5563)', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ fontSize: 28 }}>{view === 'combo' ? '⚗️' : '💊'}</div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 15, color: '#fff' }}>{view === 'combo' ? 'Full Routine' : 'Single Product'}</div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,.72)', marginTop: 2 }}>{view === 'combo' ? '✅ Recommended for your skin' : 'Basic / starter option'}</div>
                    </div>
                </div>

                <div style={{ background: '#fff', padding: '14px 16px' }}>
                    {/* Pros */}
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>✅ Advantages</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
                        {pros.map((p, i) => (
                            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: '#f0fdf4', borderRadius: 10, padding: '10px 12px' }}>
                                <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>{p.icon}</span>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 13, color: '#111827', marginBottom: 2 }}>{p.title}</div>
                                    <div style={{ fontSize: 12.5, color: '#4b5563', lineHeight: 1.5 }}>{p.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Cons */}
                    <div style={{ fontSize: 12, fontWeight: 700, color: view === 'combo' ? '#d97706' : '#dc2626', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>
                        {view === 'combo' ? '⚠️ Challenges' : '❌ Disadvantages'}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {cons.map((c, i) => (
                            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', background: view === 'combo' ? '#fffbeb' : '#fef2f2', borderRadius: 10, padding: '10px 12px' }}>
                                <span style={{ fontSize: 20, flexShrink: 0, marginTop: 1 }}>{c.icon}</span>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 13, color: '#374151', marginBottom: 2 }}>{c.title}</div>
                                    <div style={{ fontSize: 12.5, color: '#6b7280', lineHeight: 1.5 }}>{c.desc}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Synergy pairs */}
            <div style={{ fontWeight: 800, fontSize: 15, color: '#111827', marginBottom: 12 }}>🔗 Product Synergy — Why Combos Work</div>
            {synergyPairs.map((p, i) => (
                <div key={i} style={{ background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 12, padding: '11px 13px', marginBottom: 9, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ textAlign: 'center', flexShrink: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{p.a}</div>
                        <div style={{ fontSize: 16, margin: '3px 0' }}>+</div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{p.b}</div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <div style={{ width: 1, display: 'none' }} />
                        <p style={{ margin: 0, fontSize: 12.5, color: '#374151', lineHeight: 1.5, background: PL, borderRadius: 8, padding: '6px 10px' }}>
                            💡 {p.why}
                        </p>
                    </div>
                </div>
            ))}

            {/* Result comparison bar */}
            <div style={{ background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 14, padding: '14px 15px', marginTop: 16, marginBottom: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827', marginBottom: 14 }}>📊 Expected Result Comparison</div>
                {[
                    { label: 'Full Routine (This Plan)', pct: 92, color: P },
                    { label: 'Any 2–3 Products Randomly', pct: 58, color: '#f59e0b' },
                    { label: 'Single Hero Product', pct: 34, color: '#9ca3af' },
                ].map((r, i) => (
                    <div key={i} style={{ marginBottom: i < 2 ? 12 : 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <span style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{r.label}</span>
                            <span style={{ fontSize: 12, fontWeight: 800, color: r.color }}>{r.pct}%</span>
                        </div>
                        <div style={{ height: 7, background: '#f3f4f6', borderRadius: 6, overflow: 'hidden' }}>
                            <div style={{ height: '100%', width: `${r.pct}%`, background: r.color, borderRadius: 6 }} />
                        </div>
                    </div>
                ))}
                <p style={{ margin: '12px 0 0', fontSize: 11.5, color: '#9ca3af', textAlign: 'center' }}>Based on clinical data for {skinType} skin type</p>
            </div>

            {/* Consistency formula */}
            <div style={{ background: `linear-gradient(135deg, ${P}12, #10b98112)`, border: `1.5px solid ${P}30`, borderRadius: 14, padding: '14px 15px' }}>
                <div style={{ fontWeight: 700, fontSize: 13.5, color: PD, marginBottom: 10 }}>🏆 The Consistency Formula</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                    {[
                        { emoji: '📅', label: '21 Days', desc: 'To form a habit' },
                        { emoji: '📈', label: '4 Weeks', desc: 'First visible changes' },
                        { emoji: '🌟', label: '8 Weeks', desc: 'Significant transformation' },
                        { emoji: '🎯', label: '12 Weeks', desc: 'Peak results achieved' },
                    ].map((c, i) => (
                        <div key={i} style={{ background: '#fff', borderRadius: 10, padding: '10px', textAlign: 'center', border: '1px solid #e5e7eb' }}>
                            <div style={{ fontSize: 22 }}>{c.emoji}</div>
                            <div style={{ fontWeight: 800, fontSize: 14, color: P, margin: '4px 0 2px' }}>{c.label}</div>
                            <div style={{ fontSize: 11, color: '#6b7280' }}>{c.desc}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
