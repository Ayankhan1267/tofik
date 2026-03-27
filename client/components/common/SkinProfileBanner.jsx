'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import useUserStore from '../../store/userStore'
import { skinAnalysisService } from '../../services/skinAnalysisService'

const PRIMARY = '#0197a6'
const PRIMARY_DARK = '#017d89'

export default function SkinProfileBanner() {
    const { user, isAuthenticated } = useUserStore()
    const router = useRouter()
    const [show, setShow] = useState(false)
    const [checked, setChecked] = useState(false)

    useEffect(() => {
        if (!isAuthenticated || !user || checked) return
        setChecked(true)

        const key = `skin_reminder_${user._id}`
        if (localStorage.getItem(key)) return

        skinAnalysisService.getSkinAnalysis()
            .then(res => {
                const sp = res.data?.skinProfile
                if (sp && sp.analysisStatus === 'ai_analyzed' && !sp.consultation) {
                    setShow(true)
                }
            })
            .catch(() => {})
    }, [isAuthenticated, user])

    if (!show) return null

    const dismiss = () => {
        if (user?._id) localStorage.setItem(`skin_reminder_${user._id}`, '1')
        setShow(false)
    }

    return (
        <div style={{
            background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`,
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flexWrap: 'wrap'
        }}>
            <span style={{ fontSize: 18 }}>🧬</span>
            <div style={{ flex: 1, minWidth: 200 }}>
                <span style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>
                    Your AI Skin Profile is Ready!{' '}
                </span>
                <span style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12.5 }}>
                    Book a specialist consultation to unlock your full 32-point report
                </span>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                    onClick={() => { dismiss(); router.push('/skin-analysis/quiz') }}
                    style={{ background: '#fff', color: PRIMARY, border: 'none', borderRadius: 10, padding: '6px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                    View Profile →
                </button>
                <button
                    onClick={dismiss}
                    style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 10px', fontSize: 13, cursor: 'pointer' }}>
                    ✕
                </button>
            </div>
        </div>
    )
}
