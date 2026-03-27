'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { X, Sparkles, UserCheck, Brain, ArrowRight, CheckCircle2 } from 'lucide-react'
import useUserStore from '@/store/userStore'
import { useSkinProfile } from '@/hooks/useSkinProfile'
import { useUserConsultations } from '@/hooks/useConsultations'

// Session-based: show once per browser session (clears on tab close / refresh)
const SESSION_KEY = 'rabt_popup_shown'

const wasShownThisSession = () => {
    if (typeof window === 'undefined') return true
    return sessionStorage.getItem(SESSION_KEY) === '1'
}

const markShownThisSession = () => {
    if (typeof window !== 'undefined') {
        sessionStorage.setItem(SESSION_KEY, '1')
    }
}

// ── Popup: Skin Analysis Prompt ──────────────────────────────
function SkinAnalysisPopup({ onClose }) {
    const router = useRouter()
    return (
        <Overlay>
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-300">
                <div className="bg-gradient-to-br from-[#0197a6] via-teal-500 to-cyan-500 p-6 relative overflow-hidden">
                    <Blobs />
                    <CloseBtn onClose={onClose} />
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-white/80 text-xs font-semibold uppercase tracking-wide">Free · 2 Minutes</span>
                    </div>
                    <h3 className="text-white text-xl font-bold leading-tight">
                        Discover your unique skin type
                    </h3>
                    <p className="text-white/80 text-sm mt-1.5">
                        AI-powered analysis across 32 skin parameters — completely free.
                    </p>
                </div>
                <div className="p-5">
                    <ul className="space-y-2 mb-5">
                        {['Accurate skin type & texture analysis', 'Personalized product recommendations', 'Custom skincare routine'].map((p, i) => (
                            <li key={i} className="flex items-center gap-2.5">
                                <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                                <span className="text-sm text-gray-700">{p}</span>
                            </li>
                        ))}
                    </ul>
                    <PrimaryBtn gradient="from-[#0197a6] to-[#017d89]" onClick={() => { onClose(); router.push('/skin-analysis') }}>
                        <Sparkles className="w-4 h-4" />
                        Start Free AI Analysis
                        <ArrowRight className="w-4 h-4" />
                    </PrimaryBtn>
                    <SkipBtn onClose={onClose}>Maybe later</SkipBtn>
                </div>
            </div>
        </Overlay>
    )
}

// ── Popup: Consultation Prompt ───────────────────────────────
function ConsultationPopup({ onClose }) {
    const router = useRouter()
    return (
        <Overlay>
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-300">
                <div className="bg-gradient-to-br from-violet-500 via-purple-500 to-pink-500 p-6 relative overflow-hidden">
                    <Blobs />
                    <CloseBtn onClose={onClose} />
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                            <UserCheck className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-white/80 text-xs font-semibold uppercase tracking-wide">Expert Consultation</span>
                    </div>
                    <h3 className="text-white text-xl font-bold leading-tight">
                        Talk to a certified skin specialist
                    </h3>
                    <p className="text-white/80 text-sm mt-1.5">
                        Your AI profile is ready — get a live expert session now.
                    </p>
                </div>
                <div className="p-5">
                    <ul className="space-y-2 mb-5">
                        {['1-on-1 live video consultation', 'Custom routine designed for you', 'Ongoing follow-up support'].map((p, i) => (
                            <li key={i} className="flex items-center gap-2.5">
                                <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0" />
                                <span className="text-sm text-gray-700">{p}</span>
                            </li>
                        ))}
                    </ul>
                    <PrimaryBtn gradient="from-violet-500 to-pink-500" onClick={() => { onClose(); router.push('/skin-analysis') }}>
                        <UserCheck className="w-4 h-4" />
                        Book My Consultation
                        <ArrowRight className="w-4 h-4" />
                    </PrimaryBtn>
                    <SkipBtn onClose={onClose}>Not right now</SkipBtn>
                </div>
            </div>
        </Overlay>
    )
}

// ── Popup: Skin Profile Ready ────────────────────────────────
function ProfileReadyPopup({ onClose }) {
    const router = useRouter()
    return (
        <Overlay>
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-300">
                <div className="bg-gradient-to-br from-emerald-500 to-teal-500 p-6 relative overflow-hidden">
                    <Blobs />
                    <CloseBtn onClose={onClose} />
                    <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="w-6 h-6 text-white" />
                        <span className="text-white/90 text-sm font-semibold">Profile Complete!</span>
                    </div>
                    <h3 className="text-white text-xl font-bold">Your Skin Profile is Ready 🎉</h3>
                    <p className="text-white/80 text-sm mt-1.5">
                        View your personalized routine and recommended products.
                    </p>
                </div>
                <div className="p-5">
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 mb-4 flex items-center gap-3">
                        <Brain className="w-8 h-8 text-emerald-600 shrink-0" />
                        <div>
                            <p className="text-sm font-semibold text-gray-800">32-Parameter Analysis Done</p>
                            <p className="text-xs text-gray-500">Your skin profile has been fully analyzed.</p>
                        </div>
                    </div>
                    <PrimaryBtn gradient="from-emerald-500 to-teal-500" onClick={() => { onClose(); router.push('/profile/skin-profile') }}>
                        View My Skin Profile
                        <ArrowRight className="w-4 h-4" />
                    </PrimaryBtn>
                    <button
                        onClick={() => { onClose(); router.push('/skin-analysis') }}
                        className="w-full mt-2 border border-violet-200 text-violet-600 font-semibold py-2.5 rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-violet-50 transition-all">
                        <UserCheck className="w-4 h-4" />
                        Book a Specialist Session
                    </button>
                    <SkipBtn onClose={onClose}>View later</SkipBtn>
                </div>
            </div>
        </Overlay>
    )
}

// ── Shared UI helpers ────────────────────────────────────────
const Overlay = ({ children }) => (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        {children}
    </div>
)
const Blobs = () => (
    <>
        <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
        <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/10" />
    </>
)
const CloseBtn = ({ onClose }) => (
    <button onClick={onClose} className="absolute top-3 right-3 w-7 h-7 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors">
        <X className="w-4 h-4 text-white" />
    </button>
)
const PrimaryBtn = ({ children, gradient, onClick }) => (
    <button onClick={onClick} className={`w-full bg-gradient-to-r ${gradient} text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all`}>
        {children}
    </button>
)
const SkipBtn = ({ children, onClose }) => (
    <button onClick={onClose} className="w-full text-gray-400 text-xs mt-2.5 hover:text-gray-600 transition-colors py-1">
        {children}
    </button>
)

// ── Main Component ───────────────────────────────────────────
export default function HomePopups() {
    const [activePopup, setActivePopup] = useState(null)
    const [ready, setReady] = useState(false)
    const { isAuthenticated } = useUserStore()

    const { data: skinProfile } = useSkinProfile({ showErrorToast: false })
    const { data: consultationData } = useUserConsultations({ limit: 5 })

    const hasAIProfile = !!(skinProfile?.aiExtractedData || skinProfile?.aiRecommendations?.length > 0)
    const hasConsultation = (consultationData?.consultations?.length || 0) > 0

    const handleClose = useCallback(() => {
        markShownThisSession()
        setActivePopup(null)
    }, [])

    // Wait 1.5s for auth + data to settle before deciding
    useEffect(() => {
        const t = setTimeout(() => setReady(true), 1500)
        return () => clearTimeout(t)
    }, [])

    useEffect(() => {
        if (!ready) return
        if (wasShownThisSession()) return

        let popup = null
        if (isAuthenticated && hasAIProfile && !hasConsultation) {
            popup = 'consult_prompt'
        } else if (isAuthenticated && hasAIProfile) {
            popup = 'profile_ready'
        } else if (isAuthenticated && !hasAIProfile) {
            popup = 'skin_analysis_user'
        } else {
            // Guest visitor
            popup = 'skin_analysis_visitor'
        }

        const t = setTimeout(() => setActivePopup(popup), 2500)
        return () => clearTimeout(t)
    }, [ready, isAuthenticated, hasAIProfile, hasConsultation])

    if (!activePopup) return null

    if (activePopup === 'profile_ready') return <ProfileReadyPopup onClose={handleClose} />
    if (activePopup === 'consult_prompt') return <ConsultationPopup onClose={handleClose} />
    return <SkinAnalysisPopup onClose={handleClose} />
}
