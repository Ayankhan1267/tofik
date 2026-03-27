'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useUserConsultations, useUserSessions } from '@/hooks/useConsultations'
import { format, formatDistanceToNow, isPast, isToday } from 'date-fns'
import { toast } from 'sonner'

// ── colour tokens ───────────────────────────────────────────
const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'
const PP = '#f0fdfe'

// ── helpers ─────────────────────────────────────────────────
const fmtDate = (d) => {
    if (!d) return 'N/A'
    try {
        const dt = new Date(d)
        if (isToday(dt)) return 'Today'
        return format(dt, 'dd MMM yyyy')
    } catch { return 'N/A' }
}

const fmtTime = (t) => {
    if (!t) return ''
    // already formatted like "10:00 AM"
    if (/am|pm/i.test(t)) return t
    try {
        const [h, m] = t.split(':').map(Number)
        const ampm = h >= 12 ? 'PM' : 'AM'
        return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`
    } catch { return t }
}

const buildDateTime = (dateStr, timeStr) => {
    if (!dateStr || !timeStr) return null
    try {
        const datePart = dateStr.substring(0, 10)
        // timeStr may be "10:00 AM" or "10:00"
        if (/am|pm/i.test(timeStr)) {
            const [time, ampm] = timeStr.split(' ')
            const [hh, mm] = time.split(':').map(Number)
            const h24 = ampm.toUpperCase() === 'PM' ? (hh === 12 ? 12 : hh + 12) : (hh === 12 ? 0 : hh)
            return new Date(`${datePart}T${String(h24).padStart(2,'0')}:${String(mm).padStart(2,'0')}:00`)
        }
        return new Date(`${datePart}T${timeStr}:00`)
    } catch { return null }
}

const STATUS_META = {
    scheduled:  { label: 'Scheduled',   bg: '#eff6ff', color: '#1d4ed8', dot: '#3b82f6' },
    in_progress:{ label: 'Live Now 🔴', bg: '#fef2f2', color: '#dc2626', dot: '#ef4444' },
    pending:    { label: 'Awaiting',     bg: '#fefce8', color: '#92400e', dot: '#f59e0b' },
    completed:  { label: 'Completed',    bg: '#f0fdf4', color: '#15803d', dot: '#22c55e' },
    cancelled:  { label: 'Cancelled',    bg: '#f9fafb', color: '#6b7280', dot: '#9ca3af' },
    accepted:   { label: 'Confirmed',    bg: '#eff6ff', color: '#1d4ed8', dot: '#3b82f6' },
}

const StatusBadge = ({ status }) => {
    const m = STATUS_META[status] || STATUS_META.pending
    return (
        <span style={{ background: m.bg, color: m.color, padding: '3px 10px', borderRadius: 20, fontSize: 11.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: m.dot, display: 'inline-block' }} />
            {m.label}
        </span>
    )
}

// ── Countdown pill for upcoming sessions ────────────────────
function Countdown({ dateTime }) {
    const [label, setLabel] = useState('')
    useEffect(() => {
        if (!dateTime) return
        const tick = () => {
            const now = Date.now()
            const diff = dateTime.getTime() - now
            if (diff <= 0) { setLabel('Starting…'); return }
            const h = Math.floor(diff / 3600000)
            const m = Math.floor((diff % 3600000) / 60000)
            if (h > 24) setLabel(`In ${Math.floor(h / 24)}d ${h % 24}h`)
            else if (h > 0) setLabel(`In ${h}h ${m}m`)
            else setLabel(`In ${m}m`)
        }
        tick()
        const id = setInterval(tick, 30000)
        return () => clearInterval(id)
    }, [dateTime])
    if (!label) return null
    return <span style={{ background: PL, color: PD, fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 20 }}>{label}</span>
}

// ── Reschedule modal ────────────────────────────────────────
function RescheduleModal({ onClose, specialist }) {
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: 480, padding: '24px 22px 32px', boxShadow: '0 -8px 32px rgba(0,0,0,.12)' }} onClick={e => e.stopPropagation()}>
                <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '0 auto 20px' }} />
                <div style={{ fontSize: 20, fontWeight: 800, color: '#111827', marginBottom: 6 }}>Reschedule Appointment</div>
                <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 20, lineHeight: 1.6 }}>
                    To reschedule your appointment{specialist?.name ? ` with ${specialist.name}` : ''}, please contact us. We'll find the next available slot for you.
                </p>
                <a href="https://wa.me/919999999999?text=Hi%2C%20I%20want%20to%20reschedule%20my%20skin%20specialist%20appointment" target="_blank" rel="noopener noreferrer"
                    style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#25d366', color: '#fff', borderRadius: 12, padding: '13px 18px', fontWeight: 700, fontSize: 14, textDecoration: 'none', marginBottom: 10 }}>
                    <span style={{ fontSize: 22 }}>💬</span> Reschedule via WhatsApp
                </a>
                <button onClick={onClose} style={{ width: '100%', padding: '12px', background: '#f3f4f6', border: 'none', borderRadius: 12, fontWeight: 600, fontSize: 14, color: '#374151', cursor: 'pointer' }}>
                    Cancel
                </button>
            </div>
        </div>
    )
}

// ── Specialist Card (prominent header) ──────────────────────
function SpecialistCard({ specialist }) {
    if (!specialist) return null
    return (
        <div style={{ background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, borderRadius: 16, padding: '16px', marginBottom: 4, color: '#fff', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', overflow: 'hidden', border: '3px solid rgba(255,255,255,.4)', flexShrink: 0, background: 'rgba(255,255,255,.2)' }}>
                {specialist.profilePhoto
                    ? <Image src={specialist.profilePhoto} alt={specialist.name || 'Specialist'} width={60} height={60} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 800 }}>{(specialist.name || 'S').charAt(0)}</div>}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.65)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 2 }}>Your Skin Specialist</div>
                <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{specialist.name || 'Specialist'}</div>
                {specialist.specialization && <div style={{ fontSize: 12, color: 'rgba(255,255,255,.72)', marginTop: 2 }}>{specialist.specialization}</div>}
            </div>
            <div style={{ background: 'rgba(255,255,255,.2)', borderRadius: 10, padding: '6px 12px', textAlign: 'center', flexShrink: 0 }}>
                <div style={{ fontSize: 18 }}>⭐</div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,.7)', marginTop: 1 }}>Verified</div>
            </div>
        </div>
    )
}

// ── Session/Appointment card ─────────────────────────────────
function AppointmentCard({ item, type, onReschedule }) {
    // normalise data — session has .consultation nested, consultation is flat
    const isSession = type === 'session'
    const specialist = isSession ? item.specialist : null
    const consultation = isSession ? item.consultation : item
    const status = isSession ? item.status : (item.status || 'pending')

    const scheduledDate = consultation?.scheduledDate
    const scheduledTime = consultation?.scheduledTime
    const dateTime = buildDateTime(scheduledDate, scheduledTime)
    const isUpcoming = dateTime && !isPast(dateTime)
    const isLive = status === 'in_progress'
    const isDone = status === 'completed'
    const isCancelled = status === 'cancelled'

    const canStart = isSession && (status === 'scheduled' || status === 'in_progress') && dateTime && (Date.now() >= dateTime.getTime() - 5 * 60 * 1000)

    return (
        <div style={{ background: '#fff', borderRadius: 16, border: `1.5px solid ${isLive ? '#fca5a5' : isDone ? '#bbf7d0' : isCancelled ? '#e5e7eb' : '#e0f5f7'}`, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,.04)' }}>
            {/* Card top: status bar */}
            {isLive && <div style={{ background: '#fef2f2', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', display: 'inline-block', animation: 'pulse 1.4s infinite' }} />
                <span style={{ fontSize: 12, fontWeight: 700, color: '#dc2626' }}>Session is Live</span>
            </div>}

            <div style={{ padding: '14px 15px' }}>
                {/* Row 1: specialist + status */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {isSession && specialist ? (
                            <>
                                <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', background: PL, border: `2px solid ${P}30`, flexShrink: 0 }}>
                                    {specialist.profilePhoto
                                        ? <Image src={specialist.profilePhoto} alt={specialist.name} width={44} height={44} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: PL, color: P, fontWeight: 800, fontSize: 16 }}>{(specialist.name || 'S').charAt(0)}</div>}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{specialist.name}</div>
                                    <div style={{ fontSize: 12, color: '#6b7280' }}>{specialist.specialization || 'Skin Specialist'}</div>
                                </div>
                            </>
                        ) : (
                            <div>
                                <div style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>Skin Specialist</div>
                                <div style={{ fontSize: 12, color: '#9ca3af' }}>Awaiting assignment</div>
                            </div>
                        )}
                    </div>
                    <StatusBadge status={status} />
                </div>

                {/* Row 2: date / time / countdown */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#f9fafb', borderRadius: 8, padding: '5px 10px', fontSize: 12.5, fontWeight: 600, color: '#374151' }}>
                        📅 {fmtDate(scheduledDate)}
                    </span>
                    {scheduledTime && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#f9fafb', borderRadius: 8, padding: '5px 10px', fontSize: 12.5, fontWeight: 600, color: '#374151' }}>
                            🕐 {fmtTime(scheduledTime)}
                        </span>
                    )}
                    {isUpcoming && !isLive && <Countdown dateTime={dateTime} />}
                </div>

                {/* Consultation type */}
                {consultation?.type && (
                    <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 10 }}>
                        Type: <span style={{ fontWeight: 600, color: P, textTransform: 'capitalize' }}>{consultation.type}</span>
                        {consultation.consultationNumber && <span style={{ marginLeft: 8, color: '#d1d5db' }}>·</span>}
                        {consultation.consultationNumber && <span style={{ marginLeft: 8, color: '#9ca3af', fontSize: 11 }}>#{consultation.consultationNumber}</span>}
                    </div>
                )}

                {/* Cancellation reason */}
                {isCancelled && item.cancellationReason && (
                    <div style={{ background: '#fef2f2', borderRadius: 8, padding: '7px 10px', fontSize: 12, color: '#991b1b', marginBottom: 10 }}>
                        Reason: {item.cancellationReason}
                    </div>
                )}

                {/* Actions */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {/* Join session */}
                    {isSession && (status === 'scheduled' || status === 'in_progress') && item.sessionUrl && (
                        <button onClick={() => { if (canStart) window.open(item.sessionUrl, '_blank') }}
                            disabled={!canStart}
                            title={!canStart ? 'Available 5 min before start' : 'Join session'}
                            style={{ flex: 1, minWidth: 110, padding: '10px 14px', background: canStart ? (isLive ? '#dc2626' : P) : '#e5e7eb', color: canStart ? '#fff' : '#9ca3af', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: canStart ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                            🎥 {isLive ? 'Join Now' : 'Join Session'}
                        </button>
                    )}

                    {/* Reschedule — upcoming only */}
                    {(status === 'scheduled' || status === 'accepted' || status === 'pending') && !isDone && !isCancelled && (
                        <button onClick={() => onReschedule(specialist)}
                            style={{ flex: 1, minWidth: 100, padding: '10px 14px', background: PL, color: PD, border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                            🔄 Reschedule
                        </button>
                    )}

                    {/* Rebook — completed */}
                    {isDone && (
                        <Link href="/profile/skin-profile"
                            style={{ flex: 1, minWidth: 100, padding: '10px 14px', background: `linear-gradient(135deg, ${P}, ${PD})`, color: '#fff', borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                            🔁 Book Again
                        </Link>
                    )}

                    {/* View skin report — completed */}
                    {isDone && (
                        <Link href="/profile/skin-profile"
                            style={{ flex: 1, minWidth: 100, padding: '10px 14px', background: '#f0fdf4', color: '#15803d', borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, border: '1px solid #bbf7d0' }}>
                            📋 View Report
                        </Link>
                    )}
                </div>
            </div>
            <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
        </div>
    )
}

// ── Tab button ───────────────────────────────────────────────
function Tab({ active, onClick, label, count }) {
    return (
        <button onClick={onClick} style={{ flex: 1, padding: '11px 6px', background: 'transparent', border: 'none', borderBottom: active ? `3px solid ${P}` : '3px solid transparent', fontWeight: active ? 800 : 500, fontSize: 12.5, color: active ? P : '#9ca3af', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, whiteSpace: 'nowrap', transition: 'all .15s' }}>
            {label}
            {count > 0 && <span style={{ background: active ? P : '#e5e7eb', color: active ? '#fff' : '#6b7280', fontSize: 10, fontWeight: 800, padding: '1px 6px', borderRadius: 20 }}>{count}</span>}
        </button>
    )
}

// ── Loading skeleton ─────────────────────────────────────────
const Skeleton = () => (
    <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #f3f4f6', padding: 15, marginBottom: 12 }}>
        {[80, 120, 60].map((w, i) => (
            <div key={i} style={{ height: 14, background: '#f3f4f6', borderRadius: 7, width: `${w}%`, marginBottom: i < 2 ? 10 : 0, animation: 'shimmer 1.4s infinite' }} />
        ))}
        <style>{`@keyframes shimmer{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
)

// ── Main page ────────────────────────────────────────────────
export default function SkinStylistPage() {
    const [tab, setTab] = useState('upcoming')
    const [page, setPage] = useState(1)
    const [rescheduleSpecialist, setRescheduleSpecialist] = useState(null)

    const params = { page, limit: 10 }

    const { data: upcomingData, isLoading: loadingUpcoming } = useUserSessions({ ...params, status: 'scheduled', enabled: tab === 'upcoming' })
    const { data: liveData,     isLoading: loadingLive }     = useUserSessions({ ...params, status: 'in_progress', enabled: tab === 'upcoming' })
    const { data: pendingData,  isLoading: loadingPending }  = useUserConsultations({ ...params, status: 'pending', enabled: tab === 'upcoming' })
    const { data: completedData,isLoading: loadingCompleted }= useUserSessions({ ...params, status: 'completed', enabled: tab === 'completed' })
    const { data: cancelledData,isLoading: loadingCancelled }= useUserSessions({ ...params, status: 'cancelled', enabled: tab === 'cancelled' })

    const handleTabChange = (t) => { setTab(t); setPage(1) }

    // find first specialist we know about
    const firstSession = (upcomingData?.sessions || liveData?.sessions || completedData?.sessions || [])[0]
    const knownSpecialist = firstSession?.specialist

    // combine upcoming: live + scheduled + pending
    const upcomingSessions = [...(liveData?.sessions || []), ...(upcomingData?.sessions || [])]
    const pendingConsultations = pendingData?.consultations || []
    const completedSessions = completedData?.sessions || []
    const cancelledSessions = cancelledData?.sessions || []

    const upcomingCount = upcomingSessions.length + pendingConsultations.length
    const completedCount = completedSessions.length
    const cancelledCount = cancelledSessions.length

    const isLoading = (tab === 'upcoming' && (loadingUpcoming || loadingLive || loadingPending))
        || (tab === 'completed' && loadingCompleted)
        || (tab === 'cancelled' && loadingCancelled)

    const hasMore = (tab === 'upcoming' ? upcomingData : tab === 'completed' ? completedData : cancelledData)?.pagination?.pages > page

    return (
        <div style={{ paddingBottom: 32 }}>

            {/* ── Hero header ── */}
            <div style={{ background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, padding: '18px 16px 0', borderRadius: '0 0 24px 24px' }}>
                <div style={{ color: 'rgba(255,255,255,.65)', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 2 }}>Skin Consultation</div>
                <h1 style={{ margin: '0 0 14px', fontSize: 22, fontWeight: 900, color: '#fff' }}>My Appointments</h1>

                {/* stats row */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                    {[
                        { emoji: '📅', label: 'Upcoming', val: upcomingCount },
                        { emoji: '✅', label: 'Completed', val: completedCount },
                        { emoji: '❌', label: 'Cancelled', val: cancelledCount },
                    ].map((s, i) => (
                        <div key={i} style={{ background: 'rgba(255,255,255,.18)', borderRadius: 12, padding: '8px 14px', textAlign: 'center', backdropFilter: 'blur(6px)', flex: 1, minWidth: 70 }}>
                            <div style={{ fontSize: 20, fontWeight: 900, color: '#fff' }}>{s.val}</div>
                            <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,.7)', marginTop: 1 }}>{s.emoji} {s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Specialist banner if known */}
                {knownSpecialist && (
                    <div style={{ background: 'rgba(255,255,255,.14)', borderRadius: 14, padding: '11px 14px', marginBottom: 0, display: 'flex', alignItems: 'center', gap: 12, backdropFilter: 'blur(8px)' }}>
                        <div style={{ width: 46, height: 46, borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(255,255,255,.5)', flexShrink: 0 }}>
                            {knownSpecialist.profilePhoto
                                ? <Image src={knownSpecialist.profilePhoto} alt={knownSpecialist.name} width={46} height={46} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                : <div style={{ width: '100%', height: '100%', background: 'rgba(255,255,255,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: '#fff' }}>{(knownSpecialist.name || 'S').charAt(0)}</div>}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 10, color: 'rgba(255,255,255,.6)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.6 }}>Your Specialist</div>
                            <div style={{ fontWeight: 800, fontSize: 15, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{knownSpecialist.name}</div>
                            {knownSpecialist.specialization && <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.65)', marginTop: 1 }}>{knownSpecialist.specialization}</div>}
                        </div>
                        <div style={{ background: 'rgba(255,255,255,.22)', borderRadius: 8, padding: '4px 10px', fontSize: 11, fontWeight: 700, color: '#fff' }}>✅ Verified</div>
                    </div>
                )}

                {/* tabs */}
                <div style={{ display: 'flex', marginTop: 14, borderTop: '1px solid rgba(255,255,255,.15)', background: 'rgba(255,255,255,.08)' }}>
                    <Tab active={tab === 'upcoming'}   onClick={() => handleTabChange('upcoming')}   label="Upcoming"   count={upcomingCount} />
                    <Tab active={tab === 'completed'}  onClick={() => handleTabChange('completed')}  label="Completed"  count={completedCount} />
                    <Tab active={tab === 'cancelled'}  onClick={() => handleTabChange('cancelled')}  label="Cancelled"  count={cancelledCount} />
                </div>
            </div>

            {/* ── Content ── */}
            <div style={{ padding: '18px 16px 0' }}>

                {isLoading && page === 1 ? (
                    <>{[1,2].map(i => <Skeleton key={i} />)}</>
                ) : (
                    <>
                        {tab === 'upcoming' && (
                            <>
                                {upcomingSessions.length === 0 && pendingConsultations.length === 0 ? (
                                    <EmptyState
                                        emoji="📅"
                                        title="No Upcoming Appointments"
                                        desc="Book a consultation with our skin specialist and get a personalised skincare routine."
                                        cta="Book a Consultation"
                                        href="/profile/skin-profile"
                                    />
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                        {upcomingSessions.map(s => <AppointmentCard key={s._id} item={s} type="session" onReschedule={setRescheduleSpecialist} />)}
                                        {pendingConsultations.map(c => <AppointmentCard key={c._id} item={c} type="consultation" onReschedule={setRescheduleSpecialist} />)}
                                    </div>
                                )}
                            </>
                        )}

                        {tab === 'completed' && (
                            completedSessions.length === 0 ? (
                                <EmptyState emoji="✅" title="No Completed Sessions" desc="Your past consultation sessions will appear here." />
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {completedSessions.map(s => <AppointmentCard key={s._id} item={s} type="session" onReschedule={setRescheduleSpecialist} />)}
                                </div>
                            )
                        )}

                        {tab === 'cancelled' && (
                            cancelledSessions.length === 0 ? (
                                <EmptyState emoji="🚫" title="No Cancelled Sessions" desc="Cancelled consultations will appear here." />
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {cancelledSessions.map(s => <AppointmentCard key={s._id} item={s} type="session" onReschedule={setRescheduleSpecialist} />)}
                                </div>
                            )
                        )}

                        {hasMore && (
                            <div style={{ textAlign: 'center', marginTop: 18 }}>
                                <button onClick={() => setPage(p => p + 1)} disabled={isLoading}
                                    style={{ background: PL, color: PD, border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
                                    {isLoading ? 'Loading…' : 'Load More'}
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* Book CTA banner */}
                <div style={{ background: `linear-gradient(135deg, ${P}12, ${P}06)`, border: `1.5px solid ${P}30`, borderRadius: 16, padding: '16px', marginTop: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ fontSize: 32, flexShrink: 0 }}>🌿</div>
                    <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827', marginBottom: 3 }}>Need a new consultation?</div>
                        <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.5 }}>Book instant or scheduled — starting from ₹19</div>
                    </div>
                    <Link href="/profile/skin-profile"
                        style={{ background: `linear-gradient(135deg, ${P}, ${PD})`, color: '#fff', borderRadius: 10, padding: '9px 16px', fontWeight: 700, fontSize: 12.5, textDecoration: 'none', whiteSpace: 'nowrap', flexShrink: 0 }}>
                        Book Now
                    </Link>
                </div>
            </div>

            {/* Reschedule modal */}
            {rescheduleSpecialist !== null && (
                <RescheduleModal specialist={rescheduleSpecialist} onClose={() => setRescheduleSpecialist(null)} />
            )}
        </div>
    )
}

function EmptyState({ emoji, title, desc, cta, href }) {
    return (
        <div style={{ textAlign: 'center', padding: '36px 16px' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>{emoji}</div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 6 }}>{title}</div>
            <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.6, marginBottom: cta ? 18 : 0 }}>{desc}</p>
            {cta && href && (
                <Link href={href} style={{ background: `linear-gradient(135deg, ${P}, ${PD})`, color: '#fff', padding: '11px 24px', borderRadius: 12, fontWeight: 700, fontSize: 13, textDecoration: 'none', display: 'inline-block' }}>
                    {cta}
                </Link>
            )}
        </div>
    )
}
