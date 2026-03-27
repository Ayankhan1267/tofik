'use client'
import { useEffect, useState, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { skinAnalysisService } from '../../../../services/skinAnalysisService'

const PRIMARY = '#0197a6'
const PRIMARY_DARK = '#017d89'

const TIMEOUT_MINS = 10

function WaitingRoomContent() {
    const searchParams = useSearchParams()
    const router = useRouter()
    const consultationId = searchParams.get('consultationId')

    const [elapsed, setElapsed] = useState(0)          // seconds
    const [status, setStatus] = useState('waiting')    // waiting | ready | timeout | error
    const [dots, setDots] = useState('.')
    const pollRef = useRef(null)
    const timerRef = useRef(null)
    const dotsRef = useRef(null)

    // Animated dots
    useEffect(() => {
        dotsRef.current = setInterval(() => {
            setDots(d => d.length >= 3 ? '.' : d + '.')
        }, 600)
        return () => clearInterval(dotsRef.current)
    }, [])

    // Elapsed timer
    useEffect(() => {
        timerRef.current = setInterval(() => {
            setElapsed(e => e + 1)
        }, 1000)
        return () => clearInterval(timerRef.current)
    }, [])

    // Timeout after TIMEOUT_MINS
    useEffect(() => {
        if (elapsed >= TIMEOUT_MINS * 60) {
            setStatus('timeout')
            clearInterval(pollRef.current)
            clearInterval(timerRef.current)
        }
    }, [elapsed])

    // Poll for session every 5 seconds
    useEffect(() => {
        if (!consultationId) { setStatus('error'); return }

        const poll = async () => {
            try {
                const res = await skinAnalysisService.getWaitingStatus(consultationId)
                const data = res.data
                if (data?.ready && data?.sessionToken) {
                    clearInterval(pollRef.current)
                    clearInterval(timerRef.current)
                    setStatus('ready')
                    // Small delay then redirect to video session
                    setTimeout(() => {
                        router.push(`/video-session/${encodeURIComponent(data.sessionToken)}/${data.sessionToken}`)
                    }, 1500)
                }
            } catch {
                // network error — keep polling
            }
        }

        poll() // immediate first check
        pollRef.current = setInterval(poll, 5000)
        return () => clearInterval(pollRef.current)
    }, [consultationId])

    const mins = Math.floor(elapsed / 60)
    const secs = elapsed % 60
    const timeStr = `${mins}:${String(secs).padStart(2, '0')}`

    return (
        <div style={{ position: 'fixed', inset: 0, background: `linear-gradient(135deg, #0d1117 0%, #0f2027 50%, #012a2e 100%)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24 }}>

            {status === 'waiting' && (
                <>
                    {/* Pulse rings */}
                    <div style={{ position: 'relative', width: 160, height: 160, marginBottom: 40 }}>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={{
                                position: 'absolute', inset: 0, borderRadius: '50%',
                                border: `2px solid ${PRIMARY}`,
                                opacity: 0.15 + i * 0.1,
                                transform: `scale(${1 + i * 0.25})`,
                                animation: `pulse ${1.2 + i * 0.3}s ease-in-out infinite alternate`
                            }} />
                        ))}
                        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>
                            👩‍⚕️
                        </div>
                    </div>

                    <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 800, margin: '0 0 8px', textAlign: 'center', letterSpacing: '-0.5px' }}>
                        Connecting to Specialist{dots}
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, margin: '0 0 32px', textAlign: 'center', lineHeight: 1.6 }}>
                        Aapki consultation confirm ho gayi hai.<br />
                        Specialist thodi der mein join honge — please wait.
                    </p>

                    {/* Status pills */}
                    <div style={{ display: 'flex', gap: 12, marginBottom: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {[
                            { icon: '✅', text: 'Payment confirmed' },
                            { icon: '🔍', text: 'Finding specialist' },
                            { icon: '📹', text: 'Video room ready' },
                        ].map(({ icon, text }) => (
                            <div key={text} style={{ background: 'rgba(1,151,166,0.15)', border: '1px solid rgba(1,151,166,0.3)', borderRadius: 20, padding: '6px 14px', color: 'rgba(255,255,255,0.8)', fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span>{icon}</span>{text}
                            </div>
                        ))}
                    </div>

                    {/* Timer */}
                    <div style={{ textAlign: 'center', marginBottom: 24 }}>
                        <div style={{ color: PRIMARY, fontWeight: 800, fontSize: 28, fontVariantNumeric: 'tabular-nums' }}>{timeStr}</div>
                        <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, marginTop: 2 }}>Waiting time</div>
                    </div>

                    {/* Progress bar */}
                    <div style={{ width: '100%', maxWidth: 320, height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden', marginBottom: 24 }}>
                        <div style={{ height: '100%', width: `${Math.min(100, (elapsed / (TIMEOUT_MINS * 60)) * 100)}%`, background: `linear-gradient(90deg, ${PRIMARY}, ${PRIMARY_DARK})`, borderRadius: 2, transition: 'width 1s linear' }} />
                    </div>

                    <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: 11, textAlign: 'center' }}>
                        Page band mat karo — video call automatically shuru ho jaayegi
                    </p>
                </>
            )}

            {status === 'ready' && (
                <>
                    <div style={{ fontSize: 72, marginBottom: 20, animation: 'bounce 0.5s ease' }}>🎉</div>
                    <h1 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 8px', textAlign: 'center' }}>Specialist Ready!</h1>
                    <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, margin: '0 0 20px', textAlign: 'center' }}>Video call mein le ja rahe hain{dots}</p>
                    <div style={{ width: 48, height: 48, border: `3px solid ${PRIMARY}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                </>
            )}

            {status === 'timeout' && (
                <>
                    <div style={{ fontSize: 56, marginBottom: 16 }}>⏰</div>
                    <h1 style={{ color: '#fff', fontSize: 22, fontWeight: 800, margin: '0 0 8px', textAlign: 'center' }}>Koi specialist available nahi</h1>
                    <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14, margin: '0 0 24px', textAlign: 'center', lineHeight: 1.6 }}>
                        Abhi koi specialist available nahi hai.<br />
                        Aapki consultation scheduled rehegi — hum aapko notify karenge.
                    </p>
                    <button onClick={() => router.push('/profile/skin-profile')} style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, color: '#fff', border: 'none', borderRadius: 14, padding: '13px 28px', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}>
                        My Skin Profile →
                    </button>
                </>
            )}

            {status === 'error' && (
                <>
                    <div style={{ fontSize: 56, marginBottom: 16 }}>❌</div>
                    <h1 style={{ color: '#fff', fontSize: 20, fontWeight: 700, margin: '0 0 8px', textAlign: 'center' }}>Session not found</h1>
                    <button onClick={() => router.push('/profile/skin-profile')} style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, color: '#fff', border: 'none', borderRadius: 14, padding: '12px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 16 }}>
                        Go to Profile
                    </button>
                </>
            )}

            <style>{`
                @keyframes pulse { from { opacity: 0.1; transform: scale(1); } to { opacity: 0.3; } }
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes bounce { 0%,100% { transform: scale(1); } 50% { transform: scale(1.2); } }
            `}</style>
        </div>
    )
}

export default function WaitingRoomPage() {
    return (
        <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: '#0d1117' }} />}>
            <WaitingRoomContent />
        </Suspense>
    )
}
