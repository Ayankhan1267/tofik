'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { skinAnalysisService } from '@/services/skinAnalysisService'
import { razorpayService } from '@/services/razorpayService'
import useUserStore from '@/store/userStore'
import { useQuery } from '@tanstack/react-query'

const P = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

function ScoreRing({ score, max, size = 110 }) {
    const r = 44
    const circ = 2 * Math.PI * r
    const pct = Math.min(1, score / max)
    const stroke = pct >= 0.7 ? '#86efac' : pct >= 0.4 ? '#fde68a' : '#fca5a5'
    return (
        <svg width={size} height={size} viewBox="0 0 110 110" style={{ display: 'block' }}>
            <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="8" />
            <circle cx="55" cy="55" r={r} fill="none" stroke={stroke} strokeWidth="8"
                strokeDasharray={`${pct * circ} ${circ}`} strokeLinecap="round" transform="rotate(-90 55 55)" />
            <text x="55" y="51" textAnchor="middle" fill="white" fontSize="21" fontWeight="800" fontFamily="sans-serif">{score}</text>
            <text x="55" y="64" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="10" fontFamily="sans-serif">/{max}</text>
            <text x="55" y="75" textAnchor="middle" fill="rgba(255,255,255,0.45)" fontSize="7.5" fontFamily="sans-serif">SCORE</text>
        </svg>
    )
}

function MetricCard({ icon, label, value, highlight }) {
    return (
        <div style={{ background: highlight ? PL : '#f8fafb', borderRadius: 11, padding: '10px 11px', border: `1px solid ${highlight ? '#a5f3fc' : '#e5e7eb'}` }}>
            <div style={{ fontSize: 10.5, color: '#6b7280', fontWeight: 500, marginBottom: 3 }}>{icon} {label}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#1a2e2b', textTransform: 'capitalize', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value}</div>
        </div>
    )
}

function CamParam({ label, data }) {
    if (!data) return null
    const score = data.score ?? data.percentage ?? null
    const max = label === 'hydrationEstimate' ? 100 : 10
    const pct = score !== null ? Math.min(100, Math.round((score / max) * 100)) : null
    const barColor = pct === null ? P : pct >= 70 ? '#10b981' : pct >= 40 ? '#f59e0b' : '#ef4444'
    const labelStr = label.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())
    const valueStr = data.label || (score !== null ? `${score}/${max}` : data.level || data.impact || '')
    return (
        <div style={{ background: '#f9fafb', borderRadius: 11, padding: '10px 12px', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: pct !== null ? 5 : 0 }}>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: '#374151' }}>{labelStr}</span>
                <span style={{ fontSize: 11, color: barColor, fontWeight: 700, background: `${barColor}18`, padding: '2px 7px', borderRadius: 8 }}>{valueStr}</span>
            </div>
            {pct !== null && <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2 }}><div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 2 }} /></div>}
            {data.note && <p style={{ fontSize: 10, color: '#9ca3af', margin: '4px 0 0', lineHeight: 1.4 }}>{data.note}</p>}
            {data.zones && <p style={{ fontSize: 10, color: '#9ca3af', margin: '4px 0 0' }}>Zones: {data.zones.join(', ')}</p>}
            {data.reportedAge !== undefined && <p style={{ fontSize: 10, color: '#9ca3af', margin: '4px 0 0' }}>Reported: {data.reportedAge} / Est: {data.estimatedSkinAge}</p>}
        </div>
    )
}

function RoutineStep({ step, index }) {
    const colors = ['#0197a6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#3b82f6']
    const c = colors[index % colors.length]
    return (
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{index + 1}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#1a2e2b' }}>{step.productType}</div>
                {step.description && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3, lineHeight: 1.5 }}>{step.description}</div>}
                {step.recommendedProduct?.name && (
                    <div style={{ marginTop: 5, display: 'inline-flex', alignItems: 'center', gap: 4, background: PL, border: `1px solid #a5f3fc`, borderRadius: 8, padding: '3px 8px', fontSize: 11, color: PD, fontWeight: 600 }}>
                        🛍️ {step.recommendedProduct.name}
                    </div>
                )}
            </div>
        </div>
    )
}

function RoutineSection({ routine }) {
    const [tab, setTab] = useState('morning')
    const tabs = [
        { key: 'morning', label: '🌅 Morning', steps: routine?.morning || [] },
        { key: 'evening', label: '🌆 Evening', steps: routine?.evening || [] },
        { key: 'night', label: '🌙 Night', steps: routine?.night || [] },
    ].filter(t => t.steps.length > 0)

    if (tabs.length === 0) return null
    const active = tabs.find(t => t.key === tab) || tabs[0]
    const activeKey = active.key

    return (
        <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                {tabs.map(t => (
                    <button key={t.key} onClick={() => setTab(t.key)} style={{ padding: '7px 14px', borderRadius: 20, border: `2px solid ${activeKey === t.key ? P : '#e5e7eb'}`, background: activeKey === t.key ? PL : '#fff', color: activeKey === t.key ? PD : '#6b7280', fontSize: 12.5, fontWeight: activeKey === t.key ? 700 : 500, cursor: 'pointer' }}>
                        {t.label} <span style={{ background: activeKey === t.key ? P : '#e5e7eb', color: activeKey === t.key ? '#fff' : '#6b7280', borderRadius: 10, padding: '0 6px', fontSize: 10.5, marginLeft: 4 }}>{t.steps.length}</span>
                    </button>
                ))}
            </div>
            <div>
                {active.steps.map((step, i) => <RoutineStep key={i} step={step} index={i} />)}
            </div>
        </div>
    )
}

// Parse specialist custom fields into a readable list
function parseSpecialistFields(specialistData) {
    if (!specialistData) return []
    const fields = []
    if (Array.isArray(specialistData.customFields)) {
        specialistData.customFields.forEach(f => {
            if (f.key && f.value) fields.push({ key: f.key, value: f.value })
        })
    }
    // Also pick direct fields (old format)
    const directKeys = ['skinType', 'skinConcerns', 'diet', 'waterIntake', 'allergies', 'skinGoals', 'currentSkincare', 'stressLevel', 'junkIntake', 'sugarIntake']
    directKeys.forEach(k => {
        if (specialistData[k] && !fields.find(f => f.key === k)) {
            const val = Array.isArray(specialistData[k]) ? specialistData[k].join(', ') : specialistData[k]
            if (val) fields.push({ key: k, value: val })
        }
    })
    return fields
}

const fmtKey = k => k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())

const quizLabels = {
    skinType: 'Skin Type', concerns: 'Concerns', sensitivityLevel: 'Sensitivity',
    routineLevel: 'Routine Level', diet: 'Diet', waterIntake: 'Water Intake',
    stressLevel: 'Stress Level', sleepHours: 'Sleep Hours', sunExposure: 'Sun Exposure',
    pollutionLevel: 'Pollution', junkIntake: 'Junk Food', sugarIntake: 'Sugar Intake'
}

const STATUS_CFG = {
    specialist_reviewed: { bg: '#dcfce7', color: '#16a34a', text: '✅ Specialist Reviewed' },
    ai_analyzed: { bg: '#dbeafe', color: '#1d4ed8', text: '🤖 AI Analysis Ready' },
}
const GRADE_COLOR = g => (!g ? '#6b7280' : (g === 'A+' || g === 'A') ? '#10b981' : g === 'B' ? '#d97706' : '#ef4444')

export default function SkinProfilePage() {
    const { user } = useUserStore()
    const router = useRouter()
    const [showBookPopup, setShowBookPopup] = useState(false)
    const [consultType, setConsultType] = useState('scheduled')
    const [selectedSlot, setSelectedSlot] = useState(null)
    const [selectedTime, setSelectedTime] = useState('')
    const [paymentLoading, setPaymentLoading] = useState(false)
    const [pdfLoading, setPdfLoading] = useState(false)

    const { data, isLoading, isError } = useQuery({
        queryKey: ['skinAnalysis'],
        queryFn: async () => {
            const [pr, sr] = await Promise.all([
                skinAnalysisService.getSkinAnalysis(),
                skinAnalysisService.getAvailableSlots()
            ])
            return { ...pr.data, slots: sr.data?.slots || [] }
        },
        retry: false
    })

    const profile = data?.skinProfile
    const cam = profile?.cameraAnalysis
    const quizData = profile?.userQuizData
    const prevAnalysis = profile?.previousAnalysis
    const slots = data?.slots || []
    const pricing = data?.pricing || { instant: { discounted: 29, original: 299 }, schedule: { discounted: 19, original: 199 } }
    const instantAvailable = data?.instantAvailable || false

    const grade = cam?.overallSkinIndex?.grade
    const rawScore = cam?.overallSkinIndex?.score
    const scoreMax = rawScore > 10 ? 100 : 10
    const gradeColor = GRADE_COLOR(grade)
    const camEntries = cam ? Object.entries(cam).filter(([k]) => !['analysedAt', '_id', 'overallSkinIndex'].includes(k)) : []
    const quizEntries = quizData ? Object.entries(quizData).filter(([k]) => !['answeredAt', '_id', 'name', 'age', 'gender'].includes(k)) : []
    const scoreDiff = prevAnalysis?.overallScore !== undefined && rawScore !== undefined ? rawScore - prevAnalysis.overallScore : null

    const isReviewed = profile?.analysisStatus === 'specialist_reviewed'
    const statusCfg = STATUS_CFG[profile?.analysisStatus] || { bg: '#f3f4f6', color: '#6b7280', text: '⏳ Pending Analysis' }
    const frontImg = profile?.cameraImages?.front && profile.cameraImages.front !== '[captured]' ? profile.cameraImages.front : null
    const displayName = quizData?.name || (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'You')

    // Specialist data
    const specialistFields = isReviewed ? parseSpecialistFields(profile?.specialistUpdatedData) : []
    const hasRoutine = isReviewed && profile?.skinRoutine && (
        profile.skinRoutine.morning?.length > 0 || profile.skinRoutine.evening?.length > 0 || profile.skinRoutine.night?.length > 0
    )

    const handleDownloadPDF = useCallback(async () => {
        setPdfLoading(true)
        try {
            const { default: generatePDF } = await import('@/components/profile/SkinAnalysisReportPDF')
            await generatePDF({ profile, user, displayName, quizData, cam, rawScore, scoreMax, grade, camEntries, quizEntries, prevAnalysis, scoreDiff, specialistFields, isReviewed, skinRoutine: profile?.skinRoutine })
        } catch (e) { console.error('PDF error:', e) }
        finally { setPdfLoading(false) }
    }, [profile, user, displayName, quizData, cam, rawScore, scoreMax, grade, camEntries, quizEntries, prevAnalysis, scoreDiff, specialistFields, isReviewed])

    const bookConsultation = useCallback(async () => {
        if (consultType === 'scheduled' && (!selectedSlot || !selectedTime)) { alert('Please select a date and time slot'); return }
        setPaymentLoading(true)
        try {
            const orderRes = await skinAnalysisService.createConsultationOrder(consultType)
            const order = orderRes.data
            await razorpayService.initiatePayment({
                orderId: order.orderId, amount: order.amount, currency: 'INR', orderNumber: order.orderId,
                customer: { name: quizData?.name || user?.firstName || 'Customer', email: user?.email || '', contact: user?.phoneNumber || '' },
                onSuccess: async (pd) => {
                    try {
                        const vr = await skinAnalysisService.verifyBookingPayment({ ...pd, type: consultType, scheduledDate: selectedSlot, scheduledTime: selectedTime, name: quizData?.name || user?.firstName, age: quizData?.age, gender: quizData?.gender })
                        if (user?._id) localStorage.setItem(`skin_reminder_${user._id}`, '1')
                        setShowBookPopup(false)
                        if (consultType === 'instant') { window.location.href = `/skin-analysis/waiting?consultationId=${vr.data.consultation._id}` }
                        else { alert('🎉 Consultation booked!'); window.location.reload() }
                    } catch { alert('Payment verified but booking failed. Contact support.') }
                },
                onError: (e) => alert('Payment failed: ' + (e.description || 'Unknown error')),
                onDismiss: () => {}
            })
        } catch (e) { alert(e?.response?.data?.message || 'Failed to create order') }
        finally { setPaymentLoading(false) }
    }, [consultType, selectedSlot, selectedTime, quizData, user])

    if (isLoading) return (
        <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center' }}><div style={{ fontSize: 40, marginBottom: 12 }}>🧬</div><p style={{ color: '#6b7280' }}>Loading your skin profile...</p></div>
        </div>
    )

    if (isError || !profile) return (
        <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
            <div style={{ textAlign: 'center', maxWidth: 360 }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>🌿</div>
                <h2 style={{ fontWeight: 700, fontSize: 20, color: '#1a2e2b', margin: '0 0 8px' }}>No Skin Analysis Yet</h2>
                <p style={{ color: '#6b7280', fontSize: 14, margin: '0 0 20px' }}>Take the AI skin analysis to get your personalised skin report</p>
                <button onClick={() => router.push('/skin-analysis/quiz')} style={{ background: `linear-gradient(135deg,${P} 0%,${PD} 100%)`, color: '#fff', border: 'none', borderRadius: 14, padding: '13px 28px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>Start Skin Analysis →</button>
            </div>
        </div>
    )

    return (
        <>
            <style>{`
                .sp-page{background:#f0fafb;min-height:100vh;padding:24px 20px 48px}
                .sp-wrap{max-width:1080px;margin:0 auto;display:grid;grid-template-columns:330px 1fr;gap:22px;align-items:start}
                .sp-left{display:flex;flex-direction:column;gap:15px;position:sticky;top:16px}
                .sp-right{display:flex;flex-direction:column;gap:16px}
                .sp-card{background:#fff;border-radius:20px;padding:20px 18px;box-shadow:0 2px 16px rgba(1,151,166,.06)}
                .sp-title{margin:0 0 14px;font-size:15px;font-weight:700;color:#1a2e2b;display:flex;align-items:center;gap:7px}
                .cam-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
                .quiz-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
                .met-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
                .sp-pdf-btn{width:100%;background:linear-gradient(135deg,#1a2e2b 0%,#2d4a46 100%);color:#fff;border:none;border-radius:13px;padding:12px 0;font-size:14px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px}
                .sp-pdf-btn:disabled{opacity:.6;cursor:not-allowed}
                .sp-redo-btn{width:100%;background:none;border:2px solid ${P};color:${P};border-radius:13px;padding:11px 0;font-size:14px;font-weight:700;cursor:pointer}
                .sp-book-btn{width:100%;background:linear-gradient(135deg,${P} 0%,${PD} 100%);color:#fff;border:none;border-radius:14px;padding:14px 0;font-size:15px;font-weight:700;cursor:pointer}
                .spec-field-row{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #f3f4f6;align-items:flex-start}
                .spec-field-key{min-width:110px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.4px;padding-top:2px;text-transform:capitalize}
                .spec-field-val{flex:1;font-size:13px;color:#1a2e2b;font-weight:500;line-height:1.5}
                @media(max-width:820px){
                    .sp-wrap{grid-template-columns:1fr}
                    .sp-left{position:static}
                    .sp-page{padding:12px 12px 56px}
                }
                @media(max-width:400px){.cam-grid,.quiz-grid{grid-template-columns:1fr}}
            `}</style>

            <div className="sp-page">
                <div className="sp-wrap">

                    {/* ─── LEFT PANEL ─── */}
                    <div className="sp-left">

                        {/* Hero Card */}
                        <div style={{ background: `linear-gradient(145deg,${P} 0%,${PD} 100%)`, borderRadius: 22, overflow: 'hidden', boxShadow: `0 8px 32px rgba(1,151,166,.28)` }}>
                            <div style={{ padding: '26px 20px 20px', textAlign: 'center', color: '#fff' }}>
                                {frontImg ? (
                                    <div style={{ width: 80, height: 80, borderRadius: '50%', overflow: 'hidden', border: '3px solid rgba(255,255,255,.8)', margin: '0 auto 10px', boxShadow: '0 4px 16px rgba(0,0,0,.2)' }}>
                                        <img src={frontImg} alt="Skin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                ) : (
                                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,.2)', border: '3px solid rgba(255,255,255,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px', fontSize: 30, fontWeight: 800 }}>
                                        {displayName.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <h2 style={{ margin: '0 0 2px', fontSize: 18, fontWeight: 800 }}>{displayName}</h2>
                                {quizData?.age && <p style={{ margin: '0 0 14px', color: 'rgba(255,255,255,.65)', fontSize: 12 }}>Age {quizData.age}{quizData.gender ? ` · ${quizData.gender}` : ''}</p>}
                                {cam?.overallSkinIndex && (
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                                        <ScoreRing score={rawScore} max={scoreMax} size={110} />
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 14, padding: '7px 16px', marginBottom: 5, display: 'inline-block' }}>
                                                <div style={{ fontSize: 34, fontWeight: 900, color: '#fff', lineHeight: 1 }}>{grade || '–'}</div>
                                            </div>
                                            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.6)', marginBottom: 6 }}>Skin Grade</div>
                                            {scoreDiff !== null && (
                                                <div style={{ fontSize: 14, fontWeight: 800, color: scoreDiff > 0 ? '#86efac' : scoreDiff < 0 ? '#fca5a5' : 'rgba(255,255,255,.8)' }}>
                                                    {scoreDiff > 0 ? `↑ +${scoreDiff}` : scoreDiff < 0 ? `↓ ${scoreDiff}` : `→ 0`}
                                                    <div style={{ fontSize: 9, fontWeight: 400, color: 'rgba(255,255,255,.5)' }}>vs last</div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                                {cam?.overallSkinIndex?.summary && (
                                    <p style={{ margin: '12px 0 0', color: 'rgba(255,255,255,.78)', fontSize: 11.5, lineHeight: 1.55, textAlign: 'left' }}>{cam.overallSkinIndex.summary}</p>
                                )}
                            </div>
                            <div style={{ background: 'rgba(0,0,0,.18)', padding: '9px 16px', textAlign: 'center' }}>
                                <span style={{ background: statusCfg.bg, color: statusCfg.color, fontSize: 11.5, fontWeight: 700, padding: '4px 14px', borderRadius: 20 }}>{statusCfg.text}</span>
                            </div>
                        </div>

                        {/* Key Metrics */}
                        <div className="sp-card">
                            <h3 className="sp-title"><span>📊</span> Key Metrics</h3>
                            <div className="met-grid">
                                {[
                                    ['🧴', 'Skin Type', quizData?.skinType || '–', false],
                                    ['🔢', 'Skin Age', cam?.ageMismatch?.estimatedSkinAge ? `~${cam.ageMismatch.estimatedSkinAge} yrs` : quizData?.age ? `${quizData.age} yrs` : '–', false],
                                    ['💧', 'Hydration', cam?.hydrationEstimate?.label || '–', true],
                                    ['✨', 'Oiliness', cam?.oilZones?.label || '–', false],
                                    ['🔴', 'Acne Risk', cam?.acneSeverity?.label || '–', false],
                                    ['🛡️', 'Barrier', cam?.barrierHealth?.label || '–', true],
                                ].map(([icon, label, val, hl]) => <MetricCard key={label} icon={icon} label={label} value={val} highlight={hl} />)}
                            </div>
                        </div>

                        {/* PDF Button */}
                        <button className="sp-pdf-btn" onClick={handleDownloadPDF} disabled={pdfLoading}>
                            {pdfLoading ? <><span>⏳</span>Generating...</> : <><span>📄</span>Download PDF Report</>}
                        </button>

                        <button className="sp-redo-btn" onClick={() => router.push('/skin-analysis/quiz')}>🔄 Take New Analysis</button>
                    </div>

                    {/* ─── RIGHT PANEL ─── */}
                    <div className="sp-right">

                        {/* Specialist Reviewed Banner */}
                        {isReviewed && (
                            <div style={{ background: 'linear-gradient(135deg,#f0fdf4 0%,#dcfce7 100%)', border: '1.5px solid #86efac', borderRadius: 20, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                                <div style={{ fontSize: 36, flexShrink: 0 }}>👩‍⚕️</div>
                                <div>
                                    <div style={{ fontWeight: 800, color: '#15803d', fontSize: 15 }}>Specialist Review Complete!</div>
                                    <div style={{ fontSize: 12.5, color: '#4ade80', marginTop: 2 }}>Your personalised diet notes, skin routine & full report are ready below</div>
                                </div>
                            </div>
                        )}

                        {/* Progress vs Previous */}
                        {prevAnalysis?.overallScore !== undefined && cam?.overallSkinIndex && (
                            <div className="sp-card">
                                <h3 className="sp-title"><span>📈</span> Progress vs Previous Analysis</h3>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginBottom: 12 }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 3 }}>Previous</div>
                                        <div style={{ fontSize: 30, fontWeight: 800, color: '#9ca3af' }}>{prevAnalysis.overallScore}</div>
                                        <div style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af' }}>Grade {prevAnalysis.grade || '–'}</div>
                                        {prevAnalysis.analysedAt && <div style={{ fontSize: 9.5, color: '#c4b5c0', marginTop: 2 }}>{new Date(prevAnalysis.analysedAt).toLocaleDateString('en-IN')}</div>}
                                    </div>
                                    <div style={{ fontSize: 28 }}>{scoreDiff > 0 ? '📈' : scoreDiff < 0 ? '📉' : '➡️'}</div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 10, color: '#9ca3af', marginBottom: 3 }}>Current</div>
                                        <div style={{ fontSize: 30, fontWeight: 800, color: gradeColor }}>{rawScore}</div>
                                        <div style={{ fontSize: 11, fontWeight: 700, color: gradeColor }}>Grade {grade || '–'}</div>
                                    </div>
                                </div>
                                {scoreDiff !== null && (
                                    <div style={{ textAlign: 'center', padding: '9px', background: scoreDiff > 0 ? '#f0fdf4' : scoreDiff < 0 ? '#fef2f2' : PL, borderRadius: 10, fontSize: 13, fontWeight: 600, color: scoreDiff > 0 ? '#16a34a' : scoreDiff < 0 ? '#dc2626' : P }}>
                                        {scoreDiff > 0 ? `🎉 Skin improved by ${scoreDiff} points!` : scoreDiff < 0 ? `⚠️ Score dropped by ${Math.abs(scoreDiff)} pts` : `✅ Skin score unchanged`}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── Specialist's Notes & Diet Plan ── */}
                        {isReviewed && specialistFields.length > 0 && (
                            <div className="sp-card" style={{ border: '1.5px solid #d1fae5' }}>
                                <h3 className="sp-title" style={{ color: '#15803d' }}><span>👩‍⚕️</span> Specialist's Notes & Diet Plan</h3>
                                <div>
                                    {specialistFields.map((f, i) => (
                                        <div key={i} className="spec-field-row">
                                            <div className="spec-field-key">{fmtKey(f.key)}</div>
                                            <div className="spec-field-val">{Array.isArray(f.value) ? f.value.join(', ') : f.value}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* ── Personalised Skincare Routine ── */}
                        {hasRoutine && (
                            <div className="sp-card" style={{ border: '1.5px solid #e9d5ff' }}>
                                <h3 className="sp-title" style={{ color: '#7c3aed' }}><span>✨</span> Your Personalised Skincare Routine</h3>
                                <RoutineSection routine={profile.skinRoutine} />
                            </div>
                        )}

                        {/* 32-Point AI Report */}
                        <div className="sp-card">
                            <h3 className="sp-title"><span>📸</span> Full 32-Point AI Report</h3>
                            {isReviewed ? (
                                <>
                                    {camEntries.length > 0 && <div className="cam-grid">{camEntries.map(([k, v]) => <CamParam key={k} label={k} data={v} />)}</div>}
                                    {quizEntries.length > 0 && (
                                        <div style={{ marginTop: 16, borderTop: '1px solid #f0f0f0', paddingTop: 16 }}>
                                            <h4 style={{ margin: '0 0 12px', fontSize: 13.5, fontWeight: 700, color: '#374151' }}>🧘 Lifestyle & Quiz Answers</h4>
                                            <div className="quiz-grid">
                                                {quizEntries.map(([k, v]) => (
                                                    <div key={k} style={{ background: '#f0f9ff', borderRadius: 10, padding: '10px 12px', border: '1px solid #bae6fd' }}>
                                                        <div style={{ fontSize: 9.5, color: '#0369a1', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.3px' }}>{quizLabels[k] || k}</div>
                                                        <div style={{ fontWeight: 700, fontSize: 12.5, color: '#1a2e2b', marginTop: 3, textTransform: 'capitalize' }}>{Array.isArray(v) ? v.join(', ') : String(v ?? '–')}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div style={{ position: 'relative' }}>
                                    <div style={{ filter: 'blur(4px)', opacity: 0.28, pointerEvents: 'none' }}>
                                        {['Pore Size', 'Texture Score', 'Pigmentation', 'Wrinkles', 'UV Damage', 'Redness Level', 'Hydration', 'Acne Severity', 'Barrier Health', 'Elasticity'].map((l, i) => (
                                            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #f3f4f6' }}>
                                                <span style={{ fontSize: 13, color: '#374151' }}>{l}</span>
                                                <div style={{ width: 90, height: 5, background: '#e5e7eb', borderRadius: 3 }}><div style={{ width: `${45 + (i * 7) % 40}%`, height: '100%', background: P, borderRadius: 3 }} /></div>
                                            </div>
                                        ))}
                                    </div>
                                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,.92)', borderRadius: 12 }}>
                                        <div style={{ textAlign: 'center', padding: '0 24px' }}>
                                            <div style={{ fontSize: 38, marginBottom: 8 }}>🔒</div>
                                            <p style={{ fontWeight: 700, color: '#1a2e2b', fontSize: 15, margin: '0 0 6px' }}>Full Report Unlocks After Specialist Review</p>
                                            <p style={{ color: '#6b7280', fontSize: 12.5, margin: '0 0 16px', lineHeight: 1.5 }}>Book a consultation — our specialist will review your 32-point AI report and prescribe your personalised routine</p>
                                            {!profile.consultation && (
                                                <button onClick={() => setShowBookPopup(true)} style={{ background: `linear-gradient(135deg,${P} 0%,${PD} 100%)`, color: '#fff', border: 'none', borderRadius: 12, padding: '11px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Book Consultation →</button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Recommended Products */}
                        {isReviewed && profile.aiRecommendations?.length > 0 && (
                            <div className="sp-card">
                                <h3 className="sp-title"><span>🛍️</span> Recommended Products</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {profile.aiRecommendations.map((rec, i) => {
                                        const product = rec.product
                                        if (!product) return null
                                        const img = product.images?.find(x => x.isPrimary)?.url || product.images?.[0]?.url
                                        return (
                                            <div key={i} style={{ display: 'flex', gap: 12, padding: '12px', border: '1px solid #e5e7eb', borderRadius: 14, background: '#fafafa' }}>
                                                {img && <img src={img} alt={product.name} style={{ width: 58, height: 58, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />}
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <div style={{ fontWeight: 700, color: '#1a2e2b', fontSize: 13 }}>{product.name}</div>
                                                    <div style={{ color: P, fontWeight: 700, fontSize: 12, marginTop: 2 }}>₹{product.currentPrice}</div>
                                                    <div style={{ color: '#6b7280', fontSize: 11.5, marginTop: 4, lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>"{rec.reason}"</div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Consultation CTA */}
                        {!profile.consultation ? (
                            <div className="sp-card" style={{ textAlign: 'center', background: 'linear-gradient(135deg,#f0fafb 0%,#e6f8fa 100%)', border: '1px solid #a5f3fc' }}>
                                <div style={{ fontSize: 40, marginBottom: 8 }}>👩‍⚕️</div>
                                <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700, color: '#1a2e2b' }}>Get Expert Consultation</h3>
                                <p style={{ margin: '0 0 16px', fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>A certified specialist will review your report and prescribe a personalised routine</p>
                                <button className="sp-book-btn" onClick={() => setShowBookPopup(true)}>Book Consultation →</button>
                            </div>
                        ) : !isReviewed ? (
                            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 20, padding: '18px', textAlign: 'center' }}>
                                <div style={{ fontSize: 32, marginBottom: 6 }}>⏳</div>
                                <div style={{ fontWeight: 700, color: '#92400e', fontSize: 14 }}>Consultation Booked!</div>
                                <div style={{ fontSize: 12.5, color: '#b45309', marginTop: 4 }}>Specialist is reviewing your 32-point report. Results will appear here soon.</div>
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>

            {/* Book Consultation Popup */}
            {showBookPopup && (
                <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                    <div onClick={() => setShowBookPopup(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.5)' }} />
                    <div style={{ position: 'relative', background: '#fff', borderRadius: '24px 24px 0 0', padding: '24px 20px 32px', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '0 auto 20px' }} />
                        <button onClick={() => setShowBookPopup(false)} style={{ position: 'absolute', top: 16, right: 16, background: '#f3f4f6', border: 'none', borderRadius: '50%', width: 32, height: 32, fontSize: 16, cursor: 'pointer' }}>✕</button>
                        <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: '#1a2e2b' }}>Book a Consultation</h2>
                        <p style={{ margin: '0 0 20px', fontSize: 13, color: '#6b7280' }}>Talk to a certified skin specialist</p>
                        <div onClick={() => instantAvailable && setConsultType('instant')} style={{ border: `2px solid ${consultType === 'instant' && instantAvailable ? P : '#e5e7eb'}`, borderRadius: 14, padding: '14px 16px', marginBottom: 10, cursor: instantAvailable ? 'pointer' : 'not-allowed', opacity: instantAvailable ? 1 : 0.5, background: consultType === 'instant' ? PL : '#fff' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: 24 }}>⚡</span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 700, color: '#1a2e2b', fontSize: 14 }}>Instant Consultation</div>
                                    <div style={{ fontSize: 11.5, color: '#6b7280' }}>{instantAvailable ? 'Connect with a specialist now' : '🕙 Available 10AM–7PM only'}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontWeight: 900, fontSize: 18, color: P }}>₹{pricing.instant.discounted}</div>
                                    <div style={{ fontSize: 10.5, color: '#9ca3af', textDecoration: 'line-through' }}>₹{pricing.instant.original}</div>
                                </div>
                            </div>
                        </div>
                        <div onClick={() => setConsultType('scheduled')} style={{ border: `2px solid ${consultType === 'scheduled' ? P : '#e5e7eb'}`, borderRadius: 14, padding: '14px 16px', marginBottom: 16, cursor: 'pointer', background: consultType === 'scheduled' ? PL : '#fff' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: 24 }}>📅</span>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 700, color: '#1a2e2b', fontSize: 14 }}>Scheduled Consultation</div>
                                    <div style={{ fontSize: 11.5, color: '#6b7280' }}>Pick a convenient date & time</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{ fontWeight: 900, fontSize: 18, color: P }}>₹{pricing.schedule?.discounted || pricing.schedule}</div>
                                    <div style={{ fontSize: 10.5, color: '#9ca3af', textDecoration: 'line-through' }}>₹{pricing.schedule?.original || 199}</div>
                                </div>
                            </div>
                        </div>
                        {consultType === 'scheduled' && slots.length > 0 && (
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Select Date</div>
                                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
                                    {slots.map(sl => (
                                        <button key={sl.date} onClick={() => { setSelectedSlot(sl.date); setSelectedTime('') }} style={{ flexShrink: 0, padding: '8px 12px', borderRadius: 10, border: `2px solid ${selectedSlot === sl.date ? P : '#e5e7eb'}`, background: selectedSlot === sl.date ? PL : '#fff', cursor: 'pointer', minWidth: 56, textAlign: 'center' }}>
                                            <div style={{ fontSize: 9.5, color: '#6b7280' }}>{sl.dayName}</div>
                                            <div style={{ fontWeight: 600, fontSize: 13 }}>{sl.dateLabel}</div>
                                        </button>
                                    ))}
                                </div>
                                {selectedSlot && (
                                    <div style={{ marginTop: 12 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Select Time</div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
                                            {(slots.find(s => s.date === selectedSlot)?.times || []).map(time => (
                                                <button key={time} onClick={() => setSelectedTime(time)} style={{ padding: '10px 0', borderRadius: 10, border: `2px solid ${selectedTime === time ? P : '#e5e7eb'}`, background: selectedTime === time ? PL : '#fff', cursor: 'pointer', fontSize: 12, fontWeight: selectedTime === time ? 700 : 400, color: selectedTime === time ? PD : '#374151' }}>{time}</button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '10px 14px', marginBottom: 16, fontSize: 12, color: '#92400e', lineHeight: 1.8 }}>
                            ✅ Full 32-point report reviewed by specialist<br />
                            ✅ Personalised skincare routine prescription<br />
                            ✅ Product recommendations for your skin
                        </div>
                        <button onClick={bookConsultation} disabled={paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))} style={{ width: '100%', background: `linear-gradient(135deg,${P} 0%,${PD} 100%)`, color: '#fff', border: 'none', borderRadius: 14, padding: '15px 0', fontSize: 16, fontWeight: 700, cursor: (paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))) ? 'not-allowed' : 'pointer', opacity: (paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))) ? 0.6 : 1 }}>
                            {paymentLoading ? '⏳ Processing...' : `💳 Pay ₹${consultType === 'instant' ? pricing.instant.discounted : (pricing.schedule?.discounted || 19)} & Book`}
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
