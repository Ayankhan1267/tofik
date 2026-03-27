'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import useUserStore from '../../../../store/userStore'
import { authService } from '../../../../services/authService'
import { skinAnalysisService } from '../../../../services/skinAnalysisService'
import { razorpayService } from '../../../../services/razorpayService'

const PRIMARY = '#0197a6'
const PRIMARY_DARK = '#017d89'
const PRIMARY_LIGHT = '#e6f8fa'
const PRIMARY_BG = 'linear-gradient(135deg, #e6f8fa 0%, #f0fafb 100%)'

const STEPS = { AUTH: 0, PERSONAL: 1, QUIZ: 2, INSTRUCTIONS: 3, CAMERA: 4, ANALYZING: 5, PROFILE: 6, CONSULTATION: 7, BOOKED: 8 }

const CAMERA_POSITIONS = [
    { key: 'front',    label: 'Front Face',    icon: '😐', guide: 'Look straight into the camera',      arrow: '⬆️', hint: 'Seedha camera ki taraf dekho' },
    { key: 'right',    label: 'Right Profile', icon: '👉', guide: 'Turn your head to the RIGHT',        arrow: '➡️', hint: 'Apna chehra daayi taraf ghuma lo' },
    { key: 'left',     label: 'Left Profile',  icon: '👈', guide: 'Turn your head to the LEFT',         arrow: '⬅️', hint: 'Apna chehra baai taraf ghuma lo' },
    { key: 'forehead', label: 'Forehead',      icon: '🙆', guide: 'Tilt your head DOWN (chin down)',    arrow: '⬇️', hint: 'Thoda neeche jhuko, maatha dikhe' },
    { key: 'nose',     label: 'Nose & Chin',   icon: '👃', guide: 'Move camera CLOSER to your nose',   arrow: '🔍', hint: 'Camera naak ke paas le aao' },
]

const QUIZ_QUESTIONS = [
    { key: 'skinType', type: 'single', question: 'How does your skin feel by midday?', options: [{ v: 'oily', l: '✨ Oily & shiny all over' }, { v: 'dry', l: '🏜️ Tight & flaky' }, { v: 'combination', l: '🔀 Oily T-zone, dry cheeks' }, { v: 'normal', l: '😊 Balanced & comfortable' }, { v: 'sensitive', l: '🌸 Reactive & sensitive' }] },
    { key: 'concerns', type: 'multi', max: 3, question: 'What are your top skin concerns? (up to 3)', options: [{ v: 'acne', l: '🔴 Acne / Breakouts' }, { v: 'pigmentation', l: '🟤 Dark spots' }, { v: 'dryness', l: '💧 Dryness / Flakiness' }, { v: 'oiliness', l: '💦 Excess oil' }, { v: 'wrinkles', l: '〰️ Fine lines / Wrinkles' }, { v: 'dark_circles', l: '😪 Dark circles' }, { v: 'pores', l: '🔍 Large pores' }, { v: 'dullness', l: '😶 Dull / Uneven tone' }] },
    { key: 'sensitivityLevel', type: 'scale', question: 'How sensitive is your skin? (1 = not at all, 5 = very sensitive)' },
    { key: 'routineLevel', type: 'single', question: 'What is your current skincare routine?', options: [{ v: 'none', l: '🚿 Just water / soap' }, { v: 'basic', l: '🧴 Basic — cleanser + moisturiser' }, { v: 'intermediate', l: '🧪 Intermediate — + serum / toner' }, { v: 'advanced', l: '⚗️ Advanced — full routine' }] },
    { key: 'diet', type: 'single', question: 'How would you describe your diet?', options: [{ v: 'healthy', l: '🥗 Mostly healthy & balanced' }, { v: 'moderate', l: '🍱 Moderate, occasional junk' }, { v: 'poor', l: '🍔 Frequent junk food' }, { v: 'vegetarian', l: '🌱 Vegetarian / Vegan' }] },
    { key: 'waterIntake', type: 'single', question: 'How much water do you drink daily?', options: [{ v: 'less_than_1L', l: '💧 Less than 1 litre' }, { v: '1_to_2L', l: '💧💧 1–2 litres' }, { v: '2_to_3L', l: '💧💧💧 2–3 litres' }, { v: 'more_than_3L', l: '🚰 More than 3 litres' }] },
    { key: 'stressLevel', type: 'single', question: 'How stressed are you on average?', options: [{ v: 'low', l: '😌 Rarely stressed' }, { v: 'moderate', l: '😐 Sometimes stressed' }, { v: 'high', l: '😰 Often stressed' }, { v: 'very_high', l: '🤯 Constantly stressed' }] },
    { key: 'sleepHours', type: 'single', question: 'How many hours of sleep do you get nightly?', options: [{ v: 'less_than_5', l: '😵 Less than 5 hrs' }, { v: '5_to_6', l: '😴 5–6 hrs' }, { v: '7_to_8', l: '😊 7–8 hrs' }, { v: 'more_than_8', l: '🛌 More than 8 hrs' }] },
    { key: 'sunExposure', type: 'single', question: 'How much sun exposure do you get daily?', options: [{ v: 'minimal', l: '🏠 Mostly indoors' }, { v: 'moderate', l: '🚶 1–2 hrs outdoors' }, { v: 'high', l: '☀️ Outdoor job/activity' }, { v: 'very_high', l: '🔆 All day outdoors' }] },
    { key: 'pollutionLevel', type: 'single', question: 'How is the pollution level in your area?', options: [{ v: 'low', l: '🌿 Low — countryside' }, { v: 'moderate', l: '🏘️ Moderate — mid city' }, { v: 'high', l: '🏙️ High — metro city' }, { v: 'very_high', l: '🌫️ Very high — heavy traffic' }] },
    { key: 'junkIntake', type: 'single', question: 'How often do you eat junk / processed food?', options: [{ v: 'low', l: '✅ Rarely' }, { v: 'moderate', l: '🤷 Once or twice a week' }, { v: 'high', l: '😬 Almost daily' }] },
    { key: 'sugarIntake', type: 'single', question: 'How much sugary food or drinks do you have?', options: [{ v: 'low', l: '✅ Rarely / no sugar' }, { v: 'moderate', l: '🍬 Occasionally' }, { v: 'high', l: '🍰 Daily sweets / sodas' }] },
]

// ── Tiny helpers ────────────────────────────────────────────────────────────
const s = (styles) => styles  // pass-through for inline style objects
const AIBubble = ({ text, avatar = '🤖' }) => (
    <div style={{ display: 'flex', gap: 10, marginBottom: 12, alignItems: 'flex-end' }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: PRIMARY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>{avatar}</div>
        <div style={{ background: '#fff', border: `1.5px solid ${PRIMARY_LIGHT}`, borderRadius: '18px 18px 18px 4px', padding: '11px 15px', maxWidth: '80%', fontSize: 14, lineHeight: 1.5, color: '#1a2e2b', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>{text}</div>
    </div>
)
const UserBubble = ({ text }) => (
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <div style={{ background: PRIMARY, borderRadius: '18px 18px 4px 18px', padding: '11px 15px', maxWidth: '80%', fontSize: 14, color: '#fff', lineHeight: 1.5 }}>{text}</div>
    </div>
)

export default function SkinAnalysisQuiz() {
    const { user, isAuthenticated, handleLoginSuccess } = useUserStore()
    const [step, setStep] = useState(STEPS.AUTH)

    // Auth
    const [phone, setPhone] = useState('')
    const [otp, setOtp] = useState('')
    const [otpSent, setOtpSent] = useState(false)
    const [authLoading, setAuthLoading] = useState(false)
    const [authError, setAuthError] = useState('')
    const [resendTimer, setResendTimer] = useState(0)

    // Personal (chatbot style)
    const [personal, setPersonal] = useState({ name: '', age: '', gender: '' })
    const [chatStep, setChatStep] = useState(0) // 0=name, 1=age, 2=gender
    const [chatInput, setChatInput] = useState('')
    const [personalMessages, setPersonalMessages] = useState([])

    // Quiz chatbot
    const [quizMessages, setQuizMessages] = useState([])
    const [quizAnswers, setQuizAnswers] = useState({})
    const [currentQ, setCurrentQ] = useState(0)
    const [scaleValue, setScaleValue] = useState(3)
    const [quizDone, setQuizDone] = useState(false)

    // Camera
    const [cameraPos, setCameraPos] = useState(0)
    const [capturedImages, setCapturedImages] = useState({})
    const [cameraActive, setCameraActive] = useState(false)
    const [countdown, setCountdown] = useState(null)
    const [facingMode, setFacingMode] = useState('user')
    const videoRef = useRef(null)
    const canvasRef = useRef(null)
    const streamRef = useRef(null)
    const countdownActiveRef = useRef(false)
    const autoStartTimerRef = useRef(null)

    // Analysis
    const [analysisResult, setAnalysisResult] = useState(null)
    const [analysisError, setAnalysisError] = useState('')

    // Consultation
    const [slots, setSlots] = useState([])
    const [instantAvailable, setInstantAvailable] = useState(false)
    const [pricing, setPricing] = useState(null)
    const [consultType, setConsultType] = useState('scheduled')
    const [selectedSlot, setSelectedSlot] = useState(null)
    const [selectedTime, setSelectedTime] = useState('')
    const [paymentLoading, setPaymentLoading] = useState(false)
    const [bookingResult, setBookingResult] = useState(null)
    const [showBookPopup, setShowBookPopup] = useState(false)

    // Returning user
    const [showReminderBanner, setShowReminderBanner] = useState(false)
    const [isReturningUser, setIsReturningUser] = useState(false)

    const chatEndRef = useRef(null)
    const inputRef = useRef(null)

    useEffect(() => {
        if (!isAuthenticated || !user) return

        const checkExisting = async () => {
            try {
                const [pr, sr] = await Promise.all([
                    skinAnalysisService.getSkinAnalysis(),
                    skinAnalysisService.getAvailableSlots()
                ])
                if (pr.data?.skinProfile) {
                    const sp = pr.data.skinProfile
                    const qd = sp.userQuizData
                    // Pre-fill personal from existing quiz data
                    if (qd) {
                        setPersonal({
                            name: qd.name || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
                            age: qd.age?.toString() || '',
                            gender: qd.gender || ''
                        })
                    } else {
                        setPersonal(p => ({ ...p, name: p.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() }))
                    }
                    setAnalysisResult(pr.data)
                    setInstantAvailable(pr.data.instantAvailable)
                    setPricing(pr.data.pricing)
                    setSlots(sr.data?.slots || [])
                    setIsReturningUser(true)
                    // Show reminder if analyzed but no consultation booked
                    if (sp.analysisStatus === 'ai_analyzed' && !sp.consultation) {
                        const key = `skin_reminder_${user._id}`
                        if (!localStorage.getItem(key)) {
                            setShowReminderBanner(true)
                        }
                    }
                    // Jump straight to PROFILE — no need to redo quiz
                    setStep(STEPS.PROFILE)
                } else {
                    // New user — start with PERSONAL
                    setPersonal(p => ({ ...p, name: p.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() }))
                    setStep(s => s === STEPS.AUTH ? STEPS.PERSONAL : s)
                }
            } catch {
                // No existing profile — new user
                setPersonal(p => ({ ...p, name: p.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() }))
                setStep(s => s === STEPS.AUTH ? STEPS.PERSONAL : s)
            }
        }

        checkExisting()
    }, [isAuthenticated])

    useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [personalMessages, quizMessages])

    // Init personal chat
    useEffect(() => {
        if (step === STEPS.PERSONAL && personalMessages.length === 0) {
            const name = personal.name
            setPersonalMessages([{ type: 'ai', text: name ? `Hi ${name}! 👋 Just confirm a few details for your skin report.` : "Hi! 👋 I'm your AI skin analyst. What's your name?" }])
            if (name) setChatStep(1)
        }
    }, [step])

    // Init quiz chat
    useEffect(() => {
        if (step === STEPS.QUIZ && quizMessages.length === 0) {
            setQuizMessages([{ type: 'ai', text: `Great, ${personal.name}! 🌿 Now I'll ask you 12 quick questions about your skin and lifestyle. Ready?` }, { type: 'ai', text: QUIZ_QUESTIONS[0].question }])
        }
    }, [step])

    // ── Resend timer ──────────────────────────────────────────────────────────
    useEffect(() => {
        if (resendTimer <= 0) return
        const t = setTimeout(() => setResendTimer(r => r - 1), 1000)
        return () => clearTimeout(t)
    }, [resendTimer])

    // ── Auth ──────────────────────────────────────────────────────────────────
    const sendOtp = async () => {
        if (!phone || phone.length < 10) { setAuthError('Enter a valid 10-digit number'); return }
        setAuthLoading(true); setAuthError('')
        try {
            await authService.login(phone)
            setOtpSent(true); setResendTimer(30)
        } catch (e) { setAuthError(e?.response?.data?.message || 'Failed to send OTP') }
        finally { setAuthLoading(false) }
    }
    const verifyOtp = async () => {
        if (!otp || otp.length < 4) { setAuthError('Enter the OTP'); return }
        setAuthLoading(true); setAuthError('')
        try {
            const res = await authService.verifyOtp(phone, otp)
            handleLoginSuccess(res.data.accessToken, res.data.user)
            const u = res.data.user
            setPersonal(p => ({ ...p, name: p.name || `${u?.firstName || ''} ${u?.lastName || ''}`.trim() }))
            setStep(STEPS.PERSONAL)
        } catch (e) { setAuthError(e?.response?.data?.message || 'Invalid OTP') }
        finally { setAuthLoading(false) }
    }
    const resendOtp = async () => {
        if (resendTimer > 0) return
        setAuthError('')
        try {
            await authService.login(phone)
            setResendTimer(30)
            setOtp('')
        } catch (e) { setAuthError('Failed to resend OTP') }
    }

    // ── Personal chatbot ──────────────────────────────────────────────────────
    const handlePersonalInput = () => {
        const val = chatInput.trim()
        if (!val) return
        setChatInput('')

        if (chatStep === 0) {
            setPersonal(p => ({ ...p, name: val }))
            setPersonalMessages(m => [...m, { type: 'user', text: val }, { type: 'ai', text: `Nice to meet you, ${val}! 😊 How old are you?` }])
            setChatStep(1)
        } else if (chatStep === 1) {
            const age = parseInt(val)
            if (!age || age < 10 || age > 100) {
                setPersonalMessages(m => [...m, { type: 'ai', text: 'Please enter a valid age (10–100)' }])
                return
            }
            setPersonal(p => ({ ...p, age: val }))
            setPersonalMessages(m => [...m, { type: 'user', text: `${val} years` }, { type: 'ai', text: 'Got it! 👍 What is your gender?' }])
            setChatStep(2)
        }
        setTimeout(() => inputRef.current?.focus(), 100)
    }
    const selectGender = (g) => {
        const label = g === 'female' ? '👩 Female' : g === 'male' ? '👨 Male' : '🧑 Other'
        setPersonal(p => ({ ...p, gender: g }))
        setPersonalMessages(m => [...m, { type: 'user', text: label }, { type: 'ai', text: `Perfect! Let's analyse your skin now. I'll ask you 12 quick questions. 💪` }])
        setChatStep(3)
        setTimeout(() => setStep(STEPS.QUIZ), 1200)
    }

    // ── Quiz chatbot ──────────────────────────────────────────────────────────
    const selectAnswer = (q, answer, displayText) => {
        const newAnswers = { ...quizAnswers, [q.key]: answer }
        setQuizAnswers(newAnswers)
        const userText = Array.isArray(displayText) ? displayText.join(', ') : displayText
        const nextIdx = currentQ + 1

        if (q.type !== 'multi') {
            setQuizMessages(m => [...m, { type: 'user', text: userText }])
            if (nextIdx < QUIZ_QUESTIONS.length) {
                setTimeout(() => {
                    setCurrentQ(nextIdx)
                    setQuizMessages(m => [...m, { type: 'ai', text: QUIZ_QUESTIONS[nextIdx].question }])
                }, 400)
            } else {
                setQuizMessages(m => [...m, { type: 'ai', text: '✅ All done! Great answers. Now let\'s get a visual look at your skin through the camera.' }])
                setQuizDone(true)
                setTimeout(() => setStep(STEPS.INSTRUCTIONS), 1500)
            }
        }
    }

    const submitMulti = () => {
        const q = QUIZ_QUESTIONS[currentQ]
        const selected = quizAnswers[q.key] || []
        if (selected.length === 0) return
        const displayText = selected.map(v => q.options.find(o => o.v === v)?.l || v).join(', ')
        setQuizMessages(m => [...m, { type: 'user', text: displayText }])
        const nextIdx = currentQ + 1
        if (nextIdx < QUIZ_QUESTIONS.length) {
            setTimeout(() => {
                setCurrentQ(nextIdx)
                setQuizMessages(m => [...m, { type: 'ai', text: QUIZ_QUESTIONS[nextIdx].question }])
            }, 400)
        } else {
            setQuizMessages(m => [...m, { type: 'ai', text: '✅ All done! Great answers.' }])
            setQuizDone(true)
            setTimeout(() => setStep(STEPS.INSTRUCTIONS), 1500)
        }
    }

    const submitScale = () => {
        const q = QUIZ_QUESTIONS[currentQ]
        selectAnswer(q, scaleValue, `${scaleValue}/5`)
    }

    const toggleMulti = (key, val, max) => {
        const current = quizAnswers[key] || []
        if (current.includes(val)) setQuizAnswers(a => ({ ...a, [key]: current.filter(v => v !== val) }))
        else if (current.length < max) setQuizAnswers(a => ({ ...a, [key]: [...current, val] }))
    }

    // ── Camera ────────────────────────────────────────────────────────────────
    const startCamera = useCallback(async (mode) => {
        try {
            streamRef.current?.getTracks().forEach(t => t.stop())
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: mode || facingMode, width: { ideal: 1280 }, height: { ideal: 720 } } })
            streamRef.current = stream
            if (videoRef.current) { videoRef.current.srcObject = stream; videoRef.current.play() }
            setCameraActive(true)
        } catch { alert('Camera access denied. Please allow camera to continue.') }
    }, [facingMode])

    const stopCamera = useCallback(() => {
        streamRef.current?.getTracks().forEach(t => t.stop())
        streamRef.current = null
        setCameraActive(false)
    }, [])

    useEffect(() => {
        if (step === STEPS.CAMERA) startCamera()
        else stopCamera()
        return () => stopCamera()
    }, [step, startCamera, stopCamera])

    const capturePhoto = useCallback(() => {
        if (!videoRef.current || !canvasRef.current) return
        const v = videoRef.current, c = canvasRef.current
        c.width = v.videoWidth; c.height = v.videoHeight
        c.getContext('2d').drawImage(v, 0, 0)
        const b64 = c.toDataURL('image/jpeg', 0.85)
        const pos = CAMERA_POSITIONS[cameraPos]
        const newImages = { ...capturedImages, [pos.key]: b64 }
        setCapturedImages(newImages)
        if (cameraPos < CAMERA_POSITIONS.length - 1) setCameraPos(p => p + 1)
        else { stopCamera(); runAnalysis(newImages) }
    }, [cameraPos, capturedImages, stopCamera])

    const capturePhotoRef = useRef(null)
    capturePhotoRef.current = capturePhoto

    const startCountdown = useCallback(() => {
        if (countdownActiveRef.current) return
        countdownActiveRef.current = true
        setCountdown(3)
        let c = 3
        const t = setInterval(() => {
            c--
            if (c <= 0) {
                clearInterval(t)
                countdownActiveRef.current = false
                setCountdown(null)
                capturePhotoRef.current?.()
            } else {
                setCountdown(c)
            }
        }, 1000)
    }, [])

    // Reset countdown guard when position changes so next tap works
    useEffect(() => {
        countdownActiveRef.current = false
    }, [cameraPos])

    // 30-second popup on profile page
    useEffect(() => {
        if (step !== STEPS.PROFILE) return
        const t = setTimeout(() => setShowBookPopup(true), 30000)
        return () => clearTimeout(t)
    }, [step])

    // ── Analysis ──────────────────────────────────────────────────────────────
    const runAnalysis = async (images) => {
        setStep(STEPS.ANALYZING); setAnalysisError('')
        try {
            await skinAnalysisService.submitAnalysis({ name: personal.name, age: parseInt(personal.age), gender: personal.gender, quizAnswers, images })
            const [pr, sr] = await Promise.all([skinAnalysisService.getSkinAnalysis(), skinAnalysisService.getAvailableSlots()])
            setAnalysisResult(pr.data)
            setInstantAvailable(pr.data.instantAvailable)
            setPricing(pr.data.pricing)
            setSlots(sr.data.slots || [])
            setStep(STEPS.PROFILE)
        } catch (e) {
            setAnalysisError(e?.response?.data?.message || 'Analysis failed. Please try again.')
            // Stay on ANALYZING step to show error — user can retry from there
        }
    }

    // ── Payment ───────────────────────────────────────────────────────────────
    const bookConsultation = async () => {
        if (consultType === 'scheduled' && (!selectedSlot || !selectedTime)) { alert('Please select a date and time slot'); return }
        setPaymentLoading(true)
        try {
            const orderRes = await skinAnalysisService.createConsultationOrder(consultType)
            const order = orderRes.data
            await razorpayService.initiatePayment({
                orderId: order.orderId, amount: order.amount, currency: 'INR', orderNumber: order.orderId,
                customer: { name: personal.name || user?.firstName || 'Customer', email: user?.email || '', contact: user?.phoneNumber || phone || '' },
                onSuccess: async (pd) => {
                    try {
                        const vr = await skinAnalysisService.verifyBookingPayment({ ...pd, type: consultType, scheduledDate: selectedSlot, scheduledTime: selectedTime, name: personal.name, age: parseInt(personal.age), gender: personal.gender })
                        if (user?._id) localStorage.setItem(`skin_reminder_${user._id}`, '1')
                        setShowReminderBanner(false)
                        if (consultType === 'instant') {
                            // Go to waiting room — specialist will join shortly
                            window.location.href = `/skin-analysis/waiting?consultationId=${vr.data.consultation._id}`
                        } else {
                            setBookingResult(vr.data)
                            setStep(STEPS.BOOKED)
                        }
                    } catch { alert('Payment verified but booking failed. Contact support.') }
                },
                onError: (e) => alert('Payment failed: ' + (e.description || 'Unknown error')),
                onDismiss: () => {}
            })
        } catch (e) { alert(e?.response?.data?.message || 'Failed to create order') }
        finally { setPaymentLoading(false) }
    }

    // ════════════════════════════════════════════════════════════════════════
    // RENDERS
    // ════════════════════════════════════════════════════════════════════════

    // ── AUTH ──────────────────────────────────────────────────────────────────
    if (step === STEPS.AUTH) return (
        <div style={{ minHeight: '100vh', background: PRIMARY_BG, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div style={{ background: '#fff', borderRadius: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.1)', padding: '32px 28px', width: '100%', maxWidth: 400 }}>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                    <div style={{ fontSize: 48, marginBottom: 8 }}>🌿</div>
                    <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: '#1a2e2b' }}>AI Skin Analysis</h1>
                    <p style={{ margin: '6px 0 0', fontSize: 13, color: '#6b7280' }}>Sign in to get your personalised skin report</p>
                </div>

                {!otpSent ? (
                    <div>
                        <label style={{ fontSize: 12, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.04em' }}>Phone Number</label>
                        <div style={{ display: 'flex', marginBottom: 12 }}>
                            <span style={{ padding: '12px 14px', background: '#f3f4f6', border: '1px solid #d1d5db', borderRight: 'none', borderRadius: '10px 0 0 10px', fontSize: 14, color: '#6b7280', whiteSpace: 'nowrap' }}>+91</span>
                            <input type="tel" maxLength={10} value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                                placeholder="10-digit mobile" onKeyDown={e => e.key === 'Enter' && sendOtp()}
                                style={{ flex: 1, padding: '12px 14px', border: '1px solid #d1d5db', borderRadius: '0 10px 10px 0', fontSize: 14, outline: 'none' }} />
                        </div>
                        {authError && <p style={{ color: '#ef4444', fontSize: 12, margin: '0 0 10px' }}>{authError}</p>}
                        <button onClick={sendOtp} disabled={authLoading} style={{ width: '100%', background: PRIMARY, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 0', fontSize: 15, fontWeight: 600, cursor: authLoading ? 'not-allowed' : 'pointer', opacity: authLoading ? 0.7 : 1 }}>
                            {authLoading ? 'Sending...' : 'Send OTP →'}
                        </button>
                    </div>
                ) : (
                    <div>
                        <p style={{ fontSize: 13, color: '#6b7280', textAlign: 'center', marginBottom: 16 }}>OTP sent to +91 {phone}</p>
                        <input type="tel" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                            placeholder="Enter OTP" onKeyDown={e => e.key === 'Enter' && verifyOtp()}
                            style={{ width: '100%', padding: '14px', border: '1px solid #d1d5db', borderRadius: 12, fontSize: 22, textAlign: 'center', letterSpacing: '0.3em', outline: 'none', marginBottom: 8, boxSizing: 'border-box' }} />
                        {authError && <p style={{ color: '#ef4444', fontSize: 12, margin: '0 0 10px', textAlign: 'center' }}>{authError}</p>}
                        <button onClick={verifyOtp} disabled={authLoading} style={{ width: '100%', background: PRIMARY, color: '#fff', border: 'none', borderRadius: 12, padding: '13px 0', fontSize: 15, fontWeight: 600, cursor: authLoading ? 'not-allowed' : 'pointer', opacity: authLoading ? 0.7 : 1, marginBottom: 12 }}>
                            {authLoading ? 'Verifying...' : 'Verify & Continue →'}
                        </button>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <button onClick={() => { setOtpSent(false); setAuthError(''); setOtp('') }} style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: 13, cursor: 'pointer', textDecoration: 'underline' }}>Change number</button>
                            <button onClick={resendOtp} disabled={resendTimer > 0} style={{ background: 'none', border: 'none', color: resendTimer > 0 ? '#9ca3af' : PRIMARY, fontSize: 13, cursor: resendTimer > 0 ? 'not-allowed' : 'pointer', fontWeight: 600 }}>
                                {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )

    // ── PERSONAL (chatbot) ────────────────────────────────────────────────────
    if (step === STEPS.PERSONAL) return (
        <div style={{ position: 'fixed', inset: 0, background: PRIMARY_BG, display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderBottom: '1px solid #e5e7eb' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: PRIMARY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🌿</div>
                <div><div style={{ fontWeight: 700, fontSize: 14, color: '#1a2e2b' }}>AI Skin Analyst</div><div style={{ fontSize: 11, color: '#10b981' }}>● Online</div></div>
            </div>

            {/* Chat area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px', display: 'flex', flexDirection: 'column' }}>
                {personalMessages.map((msg, i) => msg.type === 'ai' ? <AIBubble key={i} text={msg.text} avatar="🌿" /> : <UserBubble key={i} text={msg.text} />)}
                {chatStep === 2 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                        {[['female', '👩 Female'], ['male', '👨 Male'], ['other', '🧑 Other']].map(([g, l]) => (
                            <button key={g} onClick={() => selectGender(g)} style={{ background: '#fff', border: `2px solid ${PRIMARY}`, color: PRIMARY, borderRadius: 20, padding: '8px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{l}</button>
                        ))}
                    </div>
                )}
                <div ref={chatEndRef} />
            </div>

            {/* Input */}
            {chatStep < 2 && (
                <div style={{ padding: '12px 16px', background: '#fff', borderTop: '1px solid #e5e7eb', display: 'flex', gap: 10 }}>
                    <input ref={inputRef} type={chatStep === 1 ? 'number' : 'text'} value={chatInput}
                        onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handlePersonalInput()}
                        placeholder={chatStep === 0 ? 'Type your name...' : 'Type your age...'}
                        style={{ flex: 1, padding: '11px 16px', border: `1.5px solid #e5e7eb`, borderRadius: 24, fontSize: 14, outline: 'none' }} />
                    <button onClick={handlePersonalInput} style={{ width: 44, height: 44, borderRadius: '50%', background: PRIMARY, border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>→</button>
                </div>
            )}
        </div>
    )

    // ── QUIZ (chatbot) ────────────────────────────────────────────────────────
    if (step === STEPS.QUIZ) {
        const q = QUIZ_QUESTIONS[currentQ]
        const multiSelected = quizAnswers[q?.key] || []
        const progress = (currentQ / QUIZ_QUESTIONS.length) * 100

        return (
            <div style={{ position: 'fixed', inset: 0, background: PRIMARY_BG, display: 'flex', flexDirection: 'column' }}>
                {/* Header with progress */}
                <div style={{ padding: '12px 16px', background: '#fff', borderBottom: '1px solid #e5e7eb' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: PRIMARY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🌿</div>
                        <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 13, color: '#1a2e2b' }}>AI Skin Analyst</div></div>
                        <span style={{ fontSize: 12, color: '#6b7280' }}>{currentQ + 1}/{QUIZ_QUESTIONS.length}</span>
                    </div>
                    <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2 }}>
                        <div style={{ height: '100%', width: `${progress}%`, background: PRIMARY, borderRadius: 2, transition: 'width .4s' }} />
                    </div>
                </div>

                {/* Chat area */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column' }}>
                    {quizMessages.map((msg, i) => msg.type === 'ai' ? <AIBubble key={i} text={msg.text} avatar="🌿" /> : <UserBubble key={i} text={msg.text} />)}
                    <div ref={chatEndRef} />
                </div>

                {/* Answer area */}
                {!quizDone && q && (
                    <div style={{ background: '#fff', borderTop: '1px solid #e5e7eb', padding: '14px 16px', maxHeight: '55vh', overflowY: 'auto' }}>
                        {q.type === 'scale' && (
                            <div style={{ padding: '8px 0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b7280', marginBottom: 8 }}>
                                    <span>Not at all</span><span style={{ fontWeight: 700, color: PRIMARY, fontSize: 16 }}>{scaleValue}/5</span><span>Very sensitive</span>
                                </div>
                                <input type="range" min={1} max={5} value={scaleValue} onChange={e => setScaleValue(parseInt(e.target.value))}
                                    style={{ width: '100%', accentColor: PRIMARY, marginBottom: 12 }} />
                                <button onClick={submitScale} style={{ width: '100%', background: PRIMARY, color: '#fff', border: 'none', borderRadius: 12, padding: '12px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                                    Confirm ({scaleValue}/5) →
                                </button>
                            </div>
                        )}
                        {q.type === 'single' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {q.options.map(opt => (
                                    <button key={opt.v} onClick={() => selectAnswer(q, opt.v, opt.l)}
                                        style={{ padding: '12px 16px', border: `1.5px solid #e5e7eb`, borderRadius: 12, background: '#fff', fontSize: 14, textAlign: 'left', cursor: 'pointer', color: '#1a2e2b', transition: 'all .15s' }}
                                        onMouseEnter={e => { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.background = PRIMARY_LIGHT }}
                                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e7eb'; e.currentTarget.style.background = '#fff' }}>
                                        {opt.l}
                                    </button>
                                ))}
                            </div>
                        )}
                        {q.type === 'multi' && (
                            <div>
                                <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 8px' }}>Select up to {q.max} · {multiSelected.length}/{q.max} selected</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                                    {q.options.map(opt => {
                                        const sel = multiSelected.includes(opt.v)
                                        return (
                                            <button key={opt.v} onClick={() => toggleMulti(q.key, opt.v, q.max)}
                                                style={{ padding: '11px 16px', border: `1.5px solid ${sel ? PRIMARY : '#e5e7eb'}`, borderRadius: 12, background: sel ? PRIMARY_LIGHT : '#fff', fontSize: 14, textAlign: 'left', cursor: 'pointer', color: sel ? PRIMARY_DARK : '#1a2e2b', fontWeight: sel ? 600 : 400 }}>
                                                {opt.l}
                                            </button>
                                        )
                                    })}
                                </div>
                                <button onClick={submitMulti} disabled={multiSelected.length === 0}
                                    style={{ width: '100%', background: PRIMARY, color: '#fff', border: 'none', borderRadius: 12, padding: '12px 0', fontSize: 14, fontWeight: 600, cursor: multiSelected.length === 0 ? 'not-allowed' : 'pointer', opacity: multiSelected.length === 0 ? 0.5 : 1 }}>
                                    Confirm ({multiSelected.length} selected) →
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )
    }

    // ── INSTRUCTIONS ──────────────────────────────────────────────────────────
    if (step === STEPS.INSTRUCTIONS) return (
        <div style={{ minHeight: '100vh', background: PRIMARY_BG, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div style={{ background: '#fff', borderRadius: 24, padding: '28px 24px', width: '100%', maxWidth: 420, textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}>
                <div style={{ fontSize: 56, marginBottom: 12 }}>🫧</div>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a2e2b', margin: '0 0 6px' }}>Prepare Your Skin</h2>
                <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 20px' }}>For accurate AI analysis, please:</p>
                <div style={{ textAlign: 'left', marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[['🚿','Wash your face','Gently cleanse with water or mild face wash'],['🧻','Pat dry','Lightly pat dry with a clean towel'],['❌','Remove makeup','No makeup, glasses, or accessories'],['💡','Good lighting','Face a window or bright lamp'],['📱','Hold steady','Phone at arm\'s length, face level']].map(([icon, title, desc]) => (
                        <div key={title} style={{ display: 'flex', gap: 12, background: PRIMARY_LIGHT, borderRadius: 12, padding: '11px 14px', alignItems: 'flex-start' }}>
                            <span style={{ fontSize: 20 }}>{icon}</span>
                            <div><div style={{ fontWeight: 600, fontSize: 13, color: '#1a2e2b' }}>{title}</div><div style={{ fontSize: 12, color: '#6b7280' }}>{desc}</div></div>
                        </div>
                    ))}
                </div>
                <button onClick={() => { setCameraPos(0); setStep(STEPS.CAMERA) }} style={{ width: '100%', background: PRIMARY, color: '#fff', border: 'none', borderRadius: 14, padding: '14px 0', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>
                    📸 Open Camera
                </button>
            </div>
        </div>
    )

    // ── CAMERA ────────────────────────────────────────────────────────────────
    if (step === STEPS.CAMERA) {
        const pos = CAMERA_POSITIONS[cameraPos]
        return (
            <div style={{ position: 'fixed', inset: 0, background: '#000', display: 'flex', flexDirection: 'column' }}>
                {/* Top bar — steps */}
                <div style={{ padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.75)', zIndex: 10 }}>
                    <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>{pos.icon} {pos.label}</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        {CAMERA_POSITIONS.map((p, i) => (
                            <div key={p.key} style={{ width: 26, height: 26, borderRadius: '50%', background: i < cameraPos ? '#10b981' : i === cameraPos ? PRIMARY : '#374151', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#fff' }}>
                                {i < cameraPos ? '✓' : i + 1}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Camera feed */}
                <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
                    <video ref={videoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }} />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />

                    {/* Oval guide */}
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
                        <div style={{ width: 'min(78vw, 300px)', height: 'min(96vw, 370px)', borderRadius: '50%', border: `3px solid ${PRIMARY}`, boxShadow: `0 0 0 9999px rgba(0,0,0,0.52), 0 0 0 5px rgba(1,151,166,0.25)` }} />
                    </div>

                    {/* Position instruction overlay — shown on camera */}
                    {countdown === null && (
                        <div style={{ position: 'absolute', bottom: 16, left: 0, right: 0, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
                            <div style={{ background: 'rgba(0,0,0,0.72)', borderRadius: 16, padding: '10px 20px', textAlign: 'center', maxWidth: '85vw' }}>
                                <div style={{ fontSize: 28, lineHeight: 1 }}>{pos.arrow}</div>
                                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginTop: 4 }}>{pos.guide}</div>
                                <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>{pos.hint}</div>
                            </div>
                        </div>
                    )}

                    {/* Flip button */}
                    <button onClick={async () => {
                        const next = facingMode === 'user' ? 'environment' : 'user'
                        setFacingMode(next)
                        countdownActiveRef.current = false
                        setCameraActive(false)
                        await startCamera(next)
                    }} style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.55)', border: '1.5px solid rgba(255,255,255,0.3)', borderRadius: '50%', width: 42, height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, cursor: 'pointer', color: '#fff' }}>🔄</button>

                    {/* Countdown overlay */}
                    {countdown !== null && (
                        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.3)' }}>
                            <div style={{ color: '#fff', fontSize: '9rem', fontWeight: 900, textShadow: '0 0 40px rgba(0,0,0,0.9)', lineHeight: 1 }}>{countdown}</div>
                        </div>
                    )}
                </div>

                {/* Bottom capture bar */}
                <div style={{ background: '#000', padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ color: '#9ca3af', fontSize: 12, flex: 1 }}>Photo {cameraPos + 1} / {CAMERA_POSITIONS.length}</div>
                    <button onClick={startCountdown} disabled={countdownActiveRef.current || !cameraActive}
                        style={{ width: 70, height: 70, borderRadius: '50%', background: '#fff', border: `4px solid ${PRIMARY}`, cursor: !cameraActive ? 'not-allowed' : 'pointer', opacity: !cameraActive ? 0.5 : 1, transition: 'transform .1s', flexShrink: 0 }}
                        onMouseDown={e => e.currentTarget.style.transform = 'scale(0.92)'}
                        onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'} />
                    <div style={{ flex: 1, textAlign: 'right', color: '#9ca3af', fontSize: 11 }}>Tap to<br/>capture</div>
                </div>
            </div>
        )
    }

    // ── ANALYZING ─────────────────────────────────────────────────────────────
    if (step === STEPS.ANALYZING) return (
        <div style={{ minHeight: '100vh', background: PRIMARY_BG, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <div style={{ background: '#fff', borderRadius: 24, padding: '40px 28px', width: '100%', maxWidth: 360, textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}>
                <div style={{ fontSize: 60, marginBottom: 16, animation: 'pulse 1.5s infinite' }}>🧬</div>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a2e2b', margin: '0 0 8px' }}>AI Analysing Your Skin</h2>
                <p style={{ fontSize: 13, color: '#6b7280', margin: '0 0 24px' }}>Processing 32 skin parameters from your photos...</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24, textAlign: 'left' }}>
                    {['Analysing pore size & texture...','Detecting pigmentation...','Estimating hydration...','Checking oil zones...','Measuring UV damage...','Calculating skin index...'].map((t, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#6b7280' }}>
                            <div style={{ width: 16, height: 16, borderRadius: '50%', background: PRIMARY_LIGHT, flexShrink: 0 }} />{t}
                        </div>
                    ))}
                </div>
                <div style={{ height: 6, background: '#f3f4f6', borderRadius: 3 }}>
                    <div style={{ height: '100%', width: '75%', background: PRIMARY, borderRadius: 3 }} />
                </div>
                {analysisError && (
                    <div style={{ marginTop: 16 }}>
                        <div style={{ padding: 12, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, color: '#ef4444', fontSize: 13, marginBottom: 12 }}>{analysisError}</div>
                        <button onClick={() => { setAnalysisError(''); setCameraPos(0); setCapturedImages({}); setStep(STEPS.CAMERA) }}
                            style={{ width: '100%', background: PRIMARY, color: '#fff', border: 'none', borderRadius: 12, padding: '12px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                            🔄 Retry — Retake Photos
                        </button>
                    </div>
                )}
            </div>
        </div>
    )

    // ── Camera param helper (inline, no Tailwind) ─────────────────────────────
    const renderCamParam = (key, data) => {
        if (!data) return null
        const score = data.score ?? data.percentage ?? null
        const max = key === 'hydrationEstimate' ? 100 : 10
        const pct = score !== null ? Math.min(100, Math.round((score / max) * 100)) : null
        const barColor = pct === null ? PRIMARY : pct <= 30 ? '#10b981' : pct <= 60 ? '#f59e0b' : '#ef4444'
        const labelStr = key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())
        const valueStr = data.label || (score !== null ? `${score}/${max}` : data.level || data.impact || '')
        return (
            <div key={key} style={{ background: '#f8fafb', borderRadius: 12, padding: '11px 13px', border: '1px solid #e5e7eb' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: pct !== null ? 5 : 0 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: '#374151' }}>{labelStr}</span>
                    <span style={{ fontSize: 11.5, color: '#6b7280', fontWeight: 600 }}>{valueStr}</span>
                </div>
                {pct !== null && <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2 }}><div style={{ height: '100%', width: `${pct}%`, background: barColor, borderRadius: 2 }} /></div>}
                {data.note && <p style={{ fontSize: 11, color: '#9ca3af', margin: '4px 0 0', lineHeight: 1.4 }}>{data.note}</p>}
                {data.zones && <p style={{ fontSize: 11, color: '#9ca3af', margin: '4px 0 0' }}>Zones: {data.zones.join(', ')}</p>}
                {data.reportedAge !== undefined && <p style={{ fontSize: 11, color: '#9ca3af', margin: '4px 0 0' }}>Reported: {data.reportedAge} / Est: {data.estimatedSkinAge}</p>}
            </div>
        )
    }

    // ── PROFILE ───────────────────────────────────────────────────────────────
    if (step === STEPS.PROFILE) {
        const profile = analysisResult?.skinProfile
        const cam = profile?.cameraAnalysis
        const quizData = profile?.userQuizData
        const prevAnalysis = profile?.previousAnalysis
        const grade = cam?.overallSkinIndex?.grade
        const gradeColor = !grade ? '#6b7280' : (grade === 'A+' || grade === 'A') ? '#10b981' : grade === 'B' ? '#f59e0b' : '#f97316'
        const camEntries = cam ? Object.entries(cam).filter(([k]) => !['analysedAt', '_id', 'overallSkinIndex'].includes(k)) : []
        const quizEntries = quizData ? Object.entries(quizData).filter(([k]) => !['answeredAt', '_id', 'name', 'age', 'gender'].includes(k)) : []
        const quizLabels = { skinType: 'Skin Type', concerns: 'Concerns', sensitivityLevel: 'Sensitivity', routineLevel: 'Routine Level', diet: 'Diet', waterIntake: 'Water Intake', stressLevel: 'Stress', sleepHours: 'Sleep', sunExposure: 'Sun Exposure', pollutionLevel: 'Pollution', junkIntake: 'Junk Food', sugarIntake: 'Sugar Intake' }

        const scoreDiff = prevAnalysis?.overallScore !== undefined && cam?.overallSkinIndex?.score !== undefined
            ? cam.overallSkinIndex.score - prevAnalysis.overallScore : null

        return (
            <div style={{ minHeight: '100vh', background: PRIMARY_BG, padding: '16px' }}>
                {/* Reminder banner */}
                {showReminderBanner && (
                    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontSize: 20 }}>🔔</span>
                        <div style={{ flex: 1 }}>
                            <div style={{ color: '#fff', fontWeight: 700, fontSize: 13 }}>Your AI Skin Analysis is Ready!</div>
                            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11 }}>Book a specialist consultation to unlock your full 32-point report</div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => { setShowBookPopup(true); setShowReminderBanner(false) }} style={{ background: '#fff', color: PRIMARY, border: 'none', borderRadius: 10, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>Book Now</button>
                            <button onClick={() => { localStorage.setItem(`skin_reminder_${user?._id}`, '1'); setShowReminderBanner(false) }} style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: 10, padding: '6px 10px', fontSize: 12, cursor: 'pointer' }}>✕</button>
                        </div>
                    </div>
                )}

                <div style={{ maxWidth: 600, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16, paddingTop: showReminderBanner ? 60 : 0 }}>
                    {/* Hero */}
                    <div style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, borderRadius: 20, overflow: 'hidden' }}>
                        <div style={{ padding: '28px 24px', textAlign: 'center', color: '#fff' }}>
                            {capturedImages.front ? (
                                <div style={{ width: 90, height: 90, borderRadius: '50%', overflow: 'hidden', border: '3px solid rgba(255,255,255,0.8)', margin: '0 auto 12px', boxShadow: '0 4px 20px rgba(0,0,0,0.25)' }}>
                                    <img src={capturedImages.front} alt="Your skin" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
                                </div>
                            ) : (
                                <div style={{ fontSize: 42, marginBottom: 12 }}>🌸</div>
                            )}
                            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Your Skin Report</h2>
                            <p style={{ margin: '4px 0 0', color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>Hi, {quizData?.name || personal.name} 👋</p>
                            {cam?.overallSkinIndex && (
                                <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginTop: 20 }}>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 40, fontWeight: 900, background: '#fff', color: gradeColor, borderRadius: 14, padding: '6px 18px', display: 'inline-block' }}>{grade}</div>
                                        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4 }}>Skin Grade</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 40, fontWeight: 900 }}>{cam.overallSkinIndex.score}/{cam.overallSkinIndex.score > 10 ? 100 : 10}</div>
                                        <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4 }}>Overall Score</div>
                                    </div>
                                    {scoreDiff !== null && (
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: 28, fontWeight: 900, color: scoreDiff > 0 ? '#86efac' : scoreDiff < 0 ? '#fca5a5' : '#fff' }}>
                                                {scoreDiff > 0 ? `+${scoreDiff}` : scoreDiff}
                                            </div>
                                            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 4 }}>vs Last</div>
                                        </div>
                                    )}
                                </div>
                            )}
                            {cam?.overallSkinIndex?.summary && (
                                <p style={{ margin: '12px 0 0', color: 'rgba(255,255,255,0.85)', fontSize: 12.5, lineHeight: 1.5 }}>{cam.overallSkinIndex.summary}</p>
                            )}
                        </div>
                    </div>

                    {/* Previous vs Current comparison */}
                    {prevAnalysis?.overallScore !== undefined && cam?.overallSkinIndex && (
                        <div style={{ background: '#fff', borderRadius: 20, padding: '18px 18px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                            <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: '#1a2e2b' }}>📈 Progress vs Previous Analysis</h3>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginBottom: 12 }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 4 }}>Previous</div>
                                    <div style={{ fontSize: 30, fontWeight: 800, color: '#6b7280' }}>{prevAnalysis.overallScore}</div>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: '#6b7280' }}>Grade {prevAnalysis.grade || '–'}</div>
                                    {prevAnalysis.analysedAt && <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>{new Date(prevAnalysis.analysedAt).toLocaleDateString('en-IN')}</div>}
                                </div>
                                <div style={{ fontSize: 32 }}>{scoreDiff > 0 ? '📈' : scoreDiff < 0 ? '📉' : '➡️'}</div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 4 }}>Current</div>
                                    <div style={{ fontSize: 30, fontWeight: 800, color: gradeColor }}>{cam.overallSkinIndex.score}</div>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: gradeColor }}>Grade {grade}</div>
                                    <div style={{ fontSize: 10, color: '#9ca3af', marginTop: 2 }}>Today</div>
                                </div>
                            </div>
                            {scoreDiff !== null && (
                                <div style={{ textAlign: 'center', padding: '8px', background: scoreDiff > 0 ? '#f0fdf4' : scoreDiff < 0 ? '#fef2f2' : PRIMARY_LIGHT, borderRadius: 10, fontSize: 13, fontWeight: 600, color: scoreDiff > 0 ? '#16a34a' : scoreDiff < 0 ? '#dc2626' : PRIMARY }}>
                                    {scoreDiff > 0 ? `🎉 Your skin improved by ${scoreDiff} points!` : scoreDiff < 0 ? `⚠️ Skin score dropped by ${Math.abs(scoreDiff)} points` : `✅ Skin score unchanged`}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Quick stats */}
                    <div style={{ background: '#fff', borderRadius: 20, padding: '20px 18px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                        <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: '#1a2e2b' }}>📊 Key Skin Metrics</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            {[['🧴','Skin Type',quizData?.skinType || '–'],['🔢','Skin Age',cam?.ageMismatch?.estimatedSkinAge ? `~${cam.ageMismatch.estimatedSkinAge} yrs` : `${quizData?.age || personal.age} yrs`],['💧','Hydration',cam?.hydrationEstimate?.label || '–'],['✨','Oiliness',cam?.oilZones?.label || '–'],['🔴','Acne Risk',cam?.acneSeverity?.label || '–'],['🛡️','Barrier',cam?.barrierHealth?.label || '–']].map(([icon, label, val]) => (
                                <div key={label} style={{ background: PRIMARY_LIGHT, borderRadius: 12, padding: '12px 14px' }}>
                                    <div style={{ fontSize: 11, color: '#6b7280' }}>{icon} {label}</div>
                                    <div style={{ fontWeight: 700, fontSize: 14, color: '#1a2e2b', marginTop: 2, textTransform: 'capitalize' }}>{val}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Full analysis — locked until specialist reviewed, OR show if reviewed */}
                    <div style={{ background: '#fff', borderRadius: 20, padding: '20px 18px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                        <h3 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 700, color: '#1a2e2b' }}>📸 Full 32-Point Report</h3>
                        {profile?.analysisStatus === 'specialist_reviewed' ? (
                            <>
                                {camEntries.length > 0 && (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
                                        {camEntries.map(([key, val]) => renderCamParam(key, val))}
                                    </div>
                                )}
                                {quizEntries.length > 0 && (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                        {quizEntries.map(([key, val]) => (
                                            <div key={key} style={{ background: '#f0f9ff', borderRadius: 10, padding: '10px 12px', border: '1px solid #bae6fd' }}>
                                                <div style={{ fontSize: 10.5, color: '#0369a1', fontWeight: 600, textTransform: 'uppercase' }}>{quizLabels[key] || key}</div>
                                                <div style={{ fontWeight: 700, fontSize: 13, color: '#1a2e2b', marginTop: 3, textTransform: 'capitalize' }}>{Array.isArray(val) ? val.join(', ') : String(val ?? '–')}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <div style={{ position: 'relative' }}>
                                <div style={{ filter: 'blur(4px)', opacity: 0.35, pointerEvents: 'none' }}>
                                    {['Pore Size', 'Texture Score', 'Pigmentation', 'Wrinkles', 'UV Damage', 'Redness Level', 'Hydration', 'Acne Severity', 'Barrier Health', 'Elasticity'].map(l => (
                                        <div key={l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f3f4f6' }}>
                                            <span style={{ fontSize: 13, color: '#374151' }}>{l}</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <div style={{ width: 80, height: 5, background: '#e5e7eb', borderRadius: 3 }}><div style={{ width: `${40 + Math.random() * 40}%`, height: '100%', background: PRIMARY, borderRadius: 3 }} /></div>
                                                <span style={{ fontSize: 11, color: '#9ca3af', width: 40 }}>–/10</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.92)', borderRadius: 12 }}>
                                    <div style={{ textAlign: 'center', padding: '0 24px' }}>
                                        <div style={{ fontSize: 36, marginBottom: 8 }}>🔒</div>
                                        <p style={{ fontWeight: 700, color: '#1a2e2b', fontSize: 15, margin: '0 0 6px' }}>Full Report Unlocks After Specialist Review</p>
                                        <p style={{ color: '#6b7280', fontSize: 12.5, margin: '0 0 14px' }}>Book a consultation — specialist will review your 32-point AI report and prescribe a personalised routine</p>
                                        <button onClick={() => setShowBookPopup(true)} style={{ background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, color: '#fff', border: 'none', borderRadius: 12, padding: '10px 24px', fontSize: 13.5, fontWeight: 700, cursor: 'pointer' }}>
                                            Book Consultation →
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Redo analysis button (returning users) */}
                    {isReturningUser && (
                        <button onClick={() => { setIsReturningUser(false); setCapturedImages({}); setCameraPos(0); setQuizAnswers({}); setCurrentQ(0); setQuizDone(false); setQuizMessages([]); setStep(STEPS.INSTRUCTIONS) }}
                            style={{ width: '100%', background: 'none', border: `2px solid ${PRIMARY}`, color: PRIMARY, borderRadius: 14, padding: '12px 0', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
                            🔄 Take New Analysis
                        </button>
                    )}

                    {/* Consultation CTA */}
                    {!profile?.consultation && (
                        <div style={{ background: '#fff', borderRadius: 20, padding: '22px 18px', textAlign: 'center', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                            <div style={{ fontSize: 36, marginBottom: 8 }}>👩‍⚕️</div>
                            <h3 style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700, color: '#1a2e2b' }}>Get Expert Consultation</h3>
                            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#6b7280' }}>A certified specialist will review your report and prescribe a personalised routine</p>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
                                {['✅ Full report reviewed', '✅ Custom routine', '✅ Product picks'].map(t => <span key={t} style={{ fontSize: 12, color: '#374151' }}>{t}</span>)}
                            </div>
                            <button onClick={() => setShowBookPopup(true)} style={{ width: '100%', background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, color: '#fff', border: 'none', borderRadius: 14, padding: '14px 0', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}>
                                Book Consultation →
                            </button>
                        </div>
                    )}

                    {profile?.consultation && (
                        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 20, padding: '18px', textAlign: 'center' }}>
                            <div style={{ fontSize: 32, marginBottom: 6 }}>✅</div>
                            <div style={{ fontWeight: 700, color: '#16a34a', fontSize: 15 }}>Consultation Booked!</div>
                            <div style={{ fontSize: 12, color: '#4ade80', marginTop: 4 }}>A specialist will review your report soon</div>
                        </div>
                    )}
                </div>

                {/* ── Book Consultation Popup ── */}
                {showBookPopup && (() => {
                    const p = pricing || { instant: { discounted: 29, original: 299 }, schedule: { discounted: 19, original: 199 } }
                    return (
                        <div style={{ position: 'fixed', inset: 0, zIndex: 999, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                            {/* Backdrop */}
                            <div onClick={() => setShowBookPopup(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} />
                            {/* Sheet */}
                            <div style={{ position: 'relative', background: '#fff', borderRadius: '24px 24px 0 0', padding: '24px 20px 32px', maxHeight: '90vh', overflowY: 'auto' }}>
                                {/* Drag handle */}
                                <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '0 auto 20px' }} />
                                <button onClick={() => setShowBookPopup(false)} style={{ position: 'absolute', top: 16, right: 16, background: '#f3f4f6', border: 'none', borderRadius: '50%', width: 32, height: 32, fontSize: 16, cursor: 'pointer' }}>✕</button>

                                <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: '#1a2e2b' }}>Book a Consultation</h2>
                                <p style={{ margin: '0 0 20px', fontSize: 13, color: '#6b7280' }}>Talk to a certified skin specialist</p>

                                {/* Instant */}
                                <div onClick={() => instantAvailable && setConsultType('instant')}
                                    style={{ border: `2px solid ${!instantAvailable ? '#e5e7eb' : consultType === 'instant' ? PRIMARY : '#e5e7eb'}`, borderRadius: 14, padding: '14px 16px', marginBottom: 10, cursor: instantAvailable ? 'pointer' : 'not-allowed', opacity: !instantAvailable ? 0.5 : 1, background: consultType === 'instant' ? PRIMARY_LIGHT : '#fff', position: 'relative' }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ fontSize: 26 }}>⚡</span>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 700, color: '#1a2e2b', fontSize: 15 }}>Instant Consultation</div>
                                            <div style={{ fontSize: 12, color: '#6b7280' }}>Connect with a specialist now</div>
                                            {!instantAvailable && <span style={{ fontSize: 10, background: '#f3f4f6', color: '#6b7280', padding: '2px 8px', borderRadius: 10, marginTop: 4, display: 'inline-block' }}>🕙 10AM–7PM only</span>}
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: 900, fontSize: 20, color: PRIMARY }}>₹{p.instant.discounted}</div>
                                            <div style={{ fontSize: 11, color: '#9ca3af', textDecoration: 'line-through' }}>₹{p.instant.original}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Scheduled */}
                                <div onClick={() => setConsultType('scheduled')}
                                    style={{ border: `2px solid ${consultType === 'scheduled' ? PRIMARY : '#e5e7eb'}`, borderRadius: 14, padding: '14px 16px', marginBottom: 16, cursor: 'pointer', background: consultType === 'scheduled' ? PRIMARY_LIGHT : '#fff' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                        <span style={{ fontSize: 26 }}>📅</span>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 700, color: '#1a2e2b', fontSize: 15 }}>Scheduled Consultation</div>
                                            <div style={{ fontSize: 12, color: '#6b7280' }}>Pick a convenient date & time</div>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <div style={{ fontWeight: 900, fontSize: 20, color: PRIMARY }}>₹{p.schedule.discounted}</div>
                                            <div style={{ fontSize: 11, color: '#9ca3af', textDecoration: 'line-through' }}>₹{p.schedule.original}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Slot picker for scheduled */}
                                {consultType === 'scheduled' && slots.length > 0 && (
                                    <div style={{ marginBottom: 16 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Select Date</div>
                                        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
                                            {slots.map(sl => (
                                                <button key={sl.date} onClick={() => { setSelectedSlot(sl.date); setSelectedTime('') }}
                                                    style={{ flexShrink: 0, padding: '8px 12px', borderRadius: 10, border: `2px solid ${selectedSlot === sl.date ? PRIMARY : '#e5e7eb'}`, background: selectedSlot === sl.date ? PRIMARY_LIGHT : '#fff', cursor: 'pointer', minWidth: 58, textAlign: 'center' }}>
                                                    <div style={{ fontSize: 10, color: '#6b7280' }}>{sl.dayName}</div>
                                                    <div style={{ fontWeight: 600, fontSize: 13 }}>{sl.dateLabel}</div>
                                                </button>
                                            ))}
                                        </div>
                                        {selectedSlot && (
                                            <div style={{ marginTop: 12 }}>
                                                <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Select Time</div>
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                                                    {(slots.find(s => s.date === selectedSlot)?.times || []).map(time => (
                                                        <button key={time} onClick={() => setSelectedTime(time)}
                                                            style={{ padding: '10px 0', borderRadius: 10, border: `2px solid ${selectedTime === time ? PRIMARY : '#e5e7eb'}`, background: selectedTime === time ? PRIMARY_LIGHT : '#fff', cursor: 'pointer', fontSize: 13, fontWeight: selectedTime === time ? 700 : 400, color: selectedTime === time ? PRIMARY_DARK : '#374151' }}>
                                                            {time}
                                                        </button>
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

                                <button
                                    onClick={bookConsultation}
                                    disabled={paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))}
                                    style={{ width: '100%', background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, color: '#fff', border: 'none', borderRadius: 14, padding: '15px 0', fontSize: 16, fontWeight: 700, cursor: (paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))) ? 'not-allowed' : 'pointer', opacity: (paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))) ? 0.6 : 1 }}>
                                    {paymentLoading ? '⏳ Processing...' : `💳 Pay ₹${consultType === 'instant' ? p.instant.discounted : p.schedule.discounted} & Book`}
                                </button>
                            </div>
                        </div>
                    )
                })()}
            </div>
        )
    }

    // ── CONSULTATION ──────────────────────────────────────────────────────────
    if (step === STEPS.CONSULTATION) {
        const p = pricing || { instant: { discounted: 29, original: 299 }, schedule: { discounted: 19, original: 199 } }
        return (
            <div style={{ minHeight: '100vh', background: PRIMARY_BG, padding: '16px' }}>
                <div style={{ maxWidth: 480, margin: '0 auto' }}>
                    <button onClick={() => setStep(STEPS.PROFILE)} style={{ background: 'none', border: 'none', color: '#6b7280', fontSize: 13, cursor: 'pointer', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 4 }}>← Back</button>
                    <div style={{ background: '#fff', borderRadius: 20, padding: '24px 20px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
                        <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: '#1a2e2b' }}>Book a Consultation</h2>
                        <p style={{ margin: '0 0 20px', fontSize: 13, color: '#6b7280' }}>Talk to a certified skin specialist</p>

                        {/* Instant */}
                        <div onClick={() => instantAvailable && setConsultType('instant')} style={{ border: `2px solid ${!instantAvailable ? '#e5e7eb' : consultType === 'instant' ? PRIMARY : '#e5e7eb'}`, borderRadius: 14, padding: '14px 16px', marginBottom: 10, cursor: instantAvailable ? 'pointer' : 'not-allowed', opacity: !instantAvailable ? 0.5 : 1, background: consultType === 'instant' ? PRIMARY_LIGHT : '#fff', position: 'relative' }}>
                            {!instantAvailable && <span style={{ fontSize: 10, background: '#f3f4f6', color: '#6b7280', padding: '2px 8px', borderRadius: 10, marginTop: 4, display: 'inline-block' }}>🕙 10AM–7PM only</span>}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: 28 }}>⚡</span>
                                <div style={{ flex: 1 }}><div style={{ fontWeight: 700, color: '#1a2e2b' }}>Instant Consultation</div><div style={{ fontSize: 12, color: '#6b7280' }}>Connect with a specialist now</div></div>
                                <div style={{ textAlign: 'right' }}><div style={{ fontWeight: 900, fontSize: 20, color: PRIMARY }}>₹{p.instant.discounted}</div><div style={{ fontSize: 11, color: '#9ca3af', textDecoration: 'line-through' }}>₹{p.instant.original}</div></div>
                            </div>
                        </div>

                        {/* Scheduled */}
                        <div onClick={() => setConsultType('scheduled')} style={{ border: `2px solid ${consultType === 'scheduled' ? PRIMARY : '#e5e7eb'}`, borderRadius: 14, padding: '14px 16px', marginBottom: 16, cursor: 'pointer', background: consultType === 'scheduled' ? PRIMARY_LIGHT : '#fff' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <span style={{ fontSize: 28 }}>📅</span>
                                <div style={{ flex: 1 }}><div style={{ fontWeight: 700, color: '#1a2e2b' }}>Scheduled Consultation</div><div style={{ fontSize: 12, color: '#6b7280' }}>Pick a convenient date & time</div></div>
                                <div style={{ textAlign: 'right' }}><div style={{ fontWeight: 900, fontSize: 20, color: PRIMARY }}>₹{p.schedule.discounted}</div><div style={{ fontSize: 11, color: '#9ca3af', textDecoration: 'line-through' }}>₹{p.schedule.original}</div></div>
                            </div>
                        </div>

                        {/* Slot picker */}
                        {consultType === 'scheduled' && slots.length > 0 && (
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Select Date</div>
                                <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8 }}>
                                    {slots.map(sl => (
                                        <button key={sl.date} onClick={() => { setSelectedSlot(sl.date); setSelectedTime('') }}
                                            style={{ flexShrink: 0, padding: '8px 12px', borderRadius: 10, border: `2px solid ${selectedSlot === sl.date ? PRIMARY : '#e5e7eb'}`, background: selectedSlot === sl.date ? PRIMARY_LIGHT : '#fff', cursor: 'pointer', minWidth: 60, textAlign: 'center' }}>
                                            <div style={{ fontSize: 11, color: '#6b7280' }}>{sl.dayName}</div>
                                            <div style={{ fontWeight: 600, fontSize: 13 }}>{sl.dateLabel}</div>
                                        </button>
                                    ))}
                                </div>
                                {selectedSlot && (
                                    <div style={{ marginTop: 12 }}>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>Select Time</div>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                                            {(slots.find(s => s.date === selectedSlot)?.times || []).map(time => (
                                                <button key={time} onClick={() => setSelectedTime(time)}
                                                    style={{ padding: '10px 0', borderRadius: 10, border: `2px solid ${selectedTime === time ? PRIMARY : '#e5e7eb'}`, background: selectedTime === time ? PRIMARY_LIGHT : '#fff', cursor: 'pointer', fontSize: 13, fontWeight: selectedTime === time ? 700 : 400, color: selectedTime === time ? PRIMARY_DARK : '#374151' }}>
                                                    {time}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '12px 14px', marginBottom: 16, fontSize: 12, color: '#92400e', lineHeight: 1.8 }}>
                            ✅ Full 32-point report reviewed by specialist<br />
                            ✅ Personalised skincare routine prescription<br />
                            ✅ Product recommendations for your skin
                        </div>

                        <button onClick={bookConsultation} disabled={paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))}
                            style={{ width: '100%', background: `linear-gradient(135deg, ${PRIMARY} 0%, ${PRIMARY_DARK} 100%)`, color: '#fff', border: 'none', borderRadius: 14, padding: '14px 0', fontSize: 16, fontWeight: 700, cursor: paymentLoading ? 'not-allowed' : 'pointer', opacity: (paymentLoading || (consultType === 'scheduled' && (!selectedSlot || !selectedTime))) ? 0.6 : 1 }}>
                            {paymentLoading ? 'Processing...' : `Pay ₹${consultType === 'instant' ? p.instant.discounted : p.schedule.discounted} & Book`}
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    // ── BOOKED ────────────────────────────────────────────────────────────────
    if (step === STEPS.BOOKED) {
        const b = bookingResult
        return (
            <div style={{ minHeight: '100vh', background: PRIMARY_BG, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
                <div style={{ background: '#fff', borderRadius: 24, padding: '36px 28px', width: '100%', maxWidth: 400, textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}>
                    <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
                    <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1a2e2b', margin: '0 0 8px' }}>Consultation Booked!</h2>
                    <p style={{ color: '#6b7280', fontSize: 13, margin: '0 0 20px' }}>{b?.message || 'Your consultation has been confirmed.'}</p>
                    {b?.consultation && (
                        <div style={{ background: PRIMARY_LIGHT, borderRadius: 14, padding: '16px', textAlign: 'left', marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {[['Booking ID', b.consultation.consultationNumber || '—'],['Type', b.type],...(b.type === 'scheduled' && b.consultation.scheduledDate ? [['Date', new Date(b.consultation.scheduledDate).toLocaleDateString('en-IN')],['Time', b.consultation.scheduledTime]] : [])].map(([label, val]) => (
                                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                                    <span style={{ color: '#6b7280' }}>{label}</span>
                                    <span style={{ fontWeight: 600, color: '#1a2e2b', textTransform: 'capitalize' }}>{val}</span>
                                </div>
                            ))}
                        </div>
                    )}
                    <button onClick={() => window.location.href = '/'} style={{ width: '100%', background: PRIMARY, color: '#fff', border: 'none', borderRadius: 14, padding: '13px 0', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}>
                        Back to Home
                    </button>
                </div>
            </div>
        )
    }

    return null
}
