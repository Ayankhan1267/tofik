'use client'

import { useRouter } from 'next/navigation'
import useUserStore from '@/store/userStore'
import { useUserSessions, useUserConsultations } from '@/hooks/useConsultations'
import { useSkinProfile } from '@/hooks/useSkinProfile'
import { Button } from '@/components/ui/button'
import { Calendar, Video, Clock, Sparkles, RefreshCw, Loader2 } from 'lucide-react'

export default function DynamicActionBox() {
    const { isAuthenticated } = useUserStore()
    
    // If not authenticated, do not even mount the content with hooks to prevent unauthorized API calls
    if (!isAuthenticated) return null;

    return <DynamicActionBoxContent />
}

function DynamicActionBoxContent() {
    const router = useRouter()

    const { data: sessionData, isLoading: sessionsLoading } = useUserSessions({
        limit: 10,
    })

    const { data: consultationData, isLoading: consultationsLoading } = useUserConsultations({
        limit: 10,
    })

    const { data: skinProfile, isLoading: profileLoading } = useSkinProfile({ showErrorToast: false })

    if (sessionsLoading || consultationsLoading) {
        return (
            <div className="w-full flex justify-center items-center py-4 bg-linear-to-r from-teal-50 to-emerald-50 border-y border-teal-100">
                <Loader2 className="w-5 h-5 text-teal-600 animate-spin" />
            </div>
        )
    }

    const sessions = sessionData?.sessions || [];
    const consultations = consultationData?.consultations || [];

    const STALE_DAYS = 3; // Hide the entire Action Box (AI + Session) 3 days after consultation
    const isStale = (dateStr) => {
        if (!dateStr) return false;
        const diff = new Date().getTime() - new Date(dateStr).getTime();
        return diff > STALE_DAYS * 24 * 60 * 60 * 1000;
    };

    // Prioritize finding an active/relevant session or consultation
    let activeSession = sessions.find(s => s.status === 'scheduled' || s.status === 'in_progress');
    
    if (!activeSession) {
        // Find recent missed or completed sessions
        activeSession = sessions.find(s => 
            (s.status === 'no_show' || s.status === 'cancelled' || s.status === 'completed')
        );
    }

    // If the active session is old (completed/missed > 3 days ago), hide the entire box including AI
    if (activeSession && ['completed', 'no_show', 'cancelled'].includes(activeSession.status)) {
        if (isStale(activeSession.consultation?.scheduledDate)) {
            return null; // Both AI and Session boxes will disappear permanently
        }
    }

    const hasAIProfile = skinProfile?.aiExtractedData || (skinProfile?.aiRecommendations && skinProfile.aiRecommendations.length > 0);

    const activeConsultation = activeSession ? null : consultations.find(c => c.status === 'pending');

    // If no session, no consultation, and no AI profile, don't show the box
    if (!activeSession && !activeConsultation && !hasAIProfile) return null;

    let sessionState = 'none';
    let isTimeReached = false;
    let cancelReason = null;
    let formattedUpcomingTime = '';

    if (activeSession) {
        if (activeSession.status === 'scheduled' || activeSession.status === 'in_progress') {
            sessionState = 'upcoming';
            const dateStr = activeSession.consultation?.scheduledDate;
            const timeStr = activeSession.consultation?.scheduledTime;
            if (dateStr && timeStr) {
                const appointmentDateTime = new Date(`${dateStr.split('T')[0]}T${timeStr}:00`);
                if (new Date().getTime() >= appointmentDateTime.getTime() - 5 * 60 * 1000) {
                    isTimeReached = true;
                }
                
                // Format for display
                const d = new Date(dateStr);
                const dateFormatted = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                const [hours, minutes] = timeStr.split(':');
                const h = parseInt(hours, 10);
                const ampm = h >= 12 ? 'PM' : 'AM';
                const hour12 = h % 12 || 12;
                formattedUpcomingTime = `${dateFormatted} at ${hour12}:${minutes} ${ampm}`;
            }
        } else if (activeSession.status === 'no_show' || activeSession.status === 'cancelled') {
            sessionState = 'missed';
            cancelReason = activeSession.cancellationReason;
        } else if (activeSession.status === 'completed') {
            sessionState = 'completed';
        }
    } else if (activeConsultation) {
        sessionState = 'pending_specialist';
    }

    const handleJoinSession = () => {
        if (activeSession?.sessionUrl) {
            window.open(activeSession.sessionUrl, '_blank')
        }
    }

    const handleViewProfile = () => {
        router.push('/profile/skin-profile')
    }

    return (
        <div className="w-full bg-linear-to-r from-slate-50 to-slate-100 border-y border-gray-200 py-3 px-4 lg:px-8 shadow-sm">
            <div className={`max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-4 ${hasAIProfile && sessionState !== 'none' ? 'justify-between' : 'justify-center'}`}>
                
                {/* AI Profile Section */}
                {hasAIProfile && (
                    <div className="w-full md:max-w-md lg:max-w-lg bg-white backdrop-blur-sm shadow-sm rounded-xl p-4 flex items-center justify-between border border-emerald-100 transition-all hover:bg-emerald-50/30">
                        <div className="flex items-center gap-3">
                            <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600 border border-emerald-100">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-gray-900">Your AI Skin Profile is Ready!</h4>
                                <p className="text-xs text-gray-500">Purchase your AI recommended products</p>
                            </div>
                        </div>
                        <Button size="sm" onClick={handleViewProfile} className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0 ml-4 rounded-full px-4 shadow-sm">
                            View Products
                        </Button>
                    </div>
                )}

                {/* Session Status Section */}
                {sessionState !== 'none' && (
                    <div className="w-full md:max-w-md lg:max-w-lg bg-white backdrop-blur-sm shadow-sm rounded-xl p-4 flex items-center justify-between border border-gray-100 transition-all hover:bg-gray-50/80">
                        {sessionState === 'upcoming' && (
                            <>
                                <div className="flex items-center gap-3 w-full">
                                    <div className="bg-blue-50 p-2 rounded-lg text-blue-600 border border-blue-100">
                                        <Video className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-gray-900">
                                            {isTimeReached ? "Session is starting now!" : "Upcoming Consultation"}
                                        </h4>
                                        <p className="text-xs text-gray-500">
                                            {isTimeReached ? "Join your skin specialist online." : formattedUpcomingTime}
                                        </p>
                                    </div>
                                </div>
                                <Button 
                                    size="sm" 
                                    onClick={handleJoinSession} 
                                    disabled={!isTimeReached}
                                    className={`shrink-0 ml-4 rounded-full px-4 shadow-sm ${isTimeReached ? 'bg-blue-600 hover:bg-blue-700 text-white animate-pulse shadow-blue-200' : 'bg-gray-100 text-gray-400'}`}
                                >
                                    {isTimeReached ? 'Join Session' : 'Waiting...'}
                                </Button>
                            </>
                        )}

                        {sessionState === 'missed' && (
                            <>
                                <div className="flex items-center gap-3 w-full">
                                    <div className="bg-orange-50 p-2 rounded-lg text-orange-600 border border-orange-100">
                                        <RefreshCw className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-gray-900">Consultation {activeSession.status === 'no_show' ? 'Missed' : 'Cancelled'}</h4>
                                        <p className="text-xs text-gray-500">{cancelReason ? cancelReason : "Please contact support to reschedule."}</p>
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" className="shrink-0 ml-4 rounded-full px-4 text-orange-700 border-orange-200" disabled>
                                    {activeSession.status === 'no_show' ? 'Missed' : 'Cancelled'}
                                </Button>
                            </>
                        )}

                        {sessionState === 'pending_specialist' && (
                            <>
                                <div className="flex items-center gap-3 w-full">
                                    <div className="bg-amber-50 p-2 rounded-lg text-amber-600 border border-amber-100">
                                        <Clock className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-gray-900">Waiting for Specialist</h4>
                                        <p className="text-xs text-gray-500">Your request is pending acceptance.</p>
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" className="shrink-0 ml-4 rounded-full px-4 text-amber-700 border-amber-200" disabled>
                                    Pending
                                </Button>
                            </>
                        )}
                        
                        {sessionState === 'completed' && (
                            <>
                                <div className="flex items-center gap-3 w-full">
                                    <div className="bg-green-50 p-2 rounded-lg text-green-600 border border-green-100">
                                        <Calendar className="w-5 h-5" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-semibold text-gray-900">Consultation Completed</h4>
                                        <p className="text-xs text-gray-500">Your specialist has provided advice.</p>
                                    </div>
                                </div>
                                <Button size="sm" onClick={handleViewProfile} className="bg-green-600 hover:bg-green-700 text-white shrink-0 ml-4 rounded-full px-4 shadow-sm">
                                    View Summary
                                </Button>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
