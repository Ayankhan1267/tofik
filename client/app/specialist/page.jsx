'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
    Users,
    Calendar,
    CheckCircle2,
    TrendingUp,
    Clock,
    Video,
    X,
    Check,
    UserCheck,
    PlayCircle,
    Ban,
    Download,
    Loader2
} from 'lucide-react'
import useUserStore from '@/store/userStore'
import {
    useDashboardStats,
    usePendingConsultations,
    useAcceptConsultation,
    useRejectConsultation,
    useSpecialistSessions,
    useCancelSession
} from '@/hooks/useConsultations'
import { toast } from 'sonner'
import generateSpecialistSkinProfilePDF from '@/components/specialist/SpecialistSkinProfilePDF'
import { consultationService } from '@/services/consultationService'

export default function SpecialistDashboard() {
    const router = useRouter()
    const { user } = useUserStore()
    const [pendingPage, setPendingPage] = useState(1)
    const [scheduledPage, setScheduledPage] = useState(1)
    const [inProgressPage, setInProgressPage] = useState(1)
    const [completedPage, setCompletedPage] = useState(1)
    const [cancelledPage, setCancelledPage] = useState(1)
    const [isDownloadingId, setIsDownloadingId] = useState(null)

    const limit = 10

    // Fetch dashboard stats
    const { data: stats, isLoading: statsLoading } = useDashboardStats()

    // Fetch pending consultations for 'Appointment Requests' card
    const { data: pendingData, isLoading: pendingLoading } = usePendingConsultations({
        page: pendingPage,
        limit
    })

    // Fetch sessions for 'My Appointments' card
    const { data: scheduledData, isLoading: scheduledLoading } = useSpecialistSessions({
        page: scheduledPage,
        limit,
        status: 'scheduled'
    })
    const { data: inProgressData, isLoading: inProgressLoading } = useSpecialistSessions({
        page: inProgressPage,
        limit,
        status: 'in_progress'
    })
    const { data: completedData, isLoading: completedLoading } = useSpecialistSessions({
        page: completedPage,
        limit,
        status: 'completed'
    })
    const { data: cancelledData, isLoading: cancelledLoading } = useSpecialistSessions({
        page: cancelledPage,
        limit,
        status: 'cancelled'
    })

    const acceptMutation = useAcceptConsultation()
    const rejectMutation = useRejectConsultation()
    const cancelMutation = useCancelSession()

    const pendingConsultations = pendingData?.consultations || []
    const scheduledSessions = scheduledData?.sessions || []
    const inProgressSessions = inProgressData?.sessions || []
    const completedSessions = completedData?.sessions || []
    const cancelledSessions = cancelledData?.sessions || []

    const pendingPagination = pendingData?.pagination || {}
    const scheduledPagination = scheduledData?.pagination || {}
    const inProgressPagination = inProgressData?.pagination || {}
    const completedPagination = completedData?.pagination || {}
    const cancelledPagination = cancelledData?.pagination || {}

    const handleAccept = async (consultationId) => {
        try {
            await acceptMutation.mutateAsync(consultationId)
        } catch (error) {
            // Error handled in hook
        }
    }

    const handleReject = async (consultationId) => {
        const reason = window.prompt('Please enter the reason for rejection:')
        if (!reason) {
            toast.error('Reason is required to reject consultation')
            return
        }

        try {
            await rejectMutation.mutateAsync({ consultationId, reason })
        } catch (error) {
            // Error handled in hook
        }
    }

    const handleCancel = async (sessionId) => {
        const reason = window.prompt('Please enter the reason for cancellation:')
        if (!reason) {
            toast.error('Reason is required to cancel a session.')
            return
        }

        if (!window.confirm('Are you sure you want to cancel this session?')) {
            return
        }
        try {
            await cancelMutation.mutateAsync({ sessionId, reason })
        } catch (error) {
            // Error handled in hook
        }
    }

    const handleDownloadPDF = async (consultationId, patientName) => {
        setIsDownloadingId(consultationId)
        try {
            const res = await consultationService.getConsultationDetails(consultationId)
            const details = res?.data
            if (details) {
                await generateSpecialistSkinProfilePDF(
                    details,
                    null,
                    `${(patientName || 'Patient').replace(/\s/g, '_')}_SkinProfile.pdf`
                )
            }
        } catch (error) {
            console.error(error)
            toast.error("Failed to download PDF")
        } finally {
            setIsDownloadingId(null)
        }
    }

    const isStartTimeReached = (startTime) => {
        if (!startTime) return false
        const appointmentDateTime = new Date(startTime)
        const now = new Date()
        // Allow starting a few minutes early, e.g., 5 minutes
        return now.getTime() >= appointmentDateTime.getTime() - 5 * 60 * 1000
    }

    const canCancelSession = (startTime) => {
        if (!startTime) return false
        const appointmentDateTime = new Date(startTime)
        const now = new Date()
        return appointmentDateTime.getTime() - now.getTime() > 5 * 60 * 1000
    }

    const formatDate = (dateString) => {
        if (!dateString) return ''
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        })
    }

    const formatTime12Hour = (timeString) => {
        if (!timeString) return ''
        const [hours, minutes] = timeString.split(':')
        const hour = parseInt(hours, 10)
        const ampm = hour >= 12 ? 'PM' : 'AM'
        const displayHour = hour % 12 || 12
        return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`
    }

    // Common Session Card Component
    const SessionCard = ({ session, showStartButton = false, showCancelButton = false }) => {
        const date = formatDate(session.consultation?.scheduledDate)
        const time = formatTime12Hour(session.consultation?.scheduledTime)
        const fullName = session.consultation?.fullName || session.user?.firstName ||'user';
        const age = session.consultation?.age || 'N/A';
        const email = session.user?.email || 'N/A';
        const mobileNumber = session.user?.phoneNumber || 'N/A';

        // Construct the correct local datetime string for the 'Start' button logic
        const getScheduledDateTimeString = () => {
            const dateStr = session.consultation?.scheduledDate;
            const timeStr = session.consultation?.scheduledTime;
            if (!dateStr || !timeStr) return null;

            const datePart = dateStr.substring(0, 10); // "YYYY-MM-DD"
            return `${datePart}T${timeStr}:00`; // "YYYY-MM-DDTHH:mm:00"
        }

        return (
            <div
                key={session._id}
                className="flex items-center justify-between p-4 bg-blue-50/50 dark:bg-gray-800/20 rounded-lg"
            >
                <div className="flex items-center gap-4">
                    <Avatar className="w-12 h-12">
                        <AvatarFallback className="bg-blue-100 dark:bg-blue-800/30 text-blue-700 dark:text-blue-300">
                            {fullName?.charAt(0)?.toUpperCase() || 'U'}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                            {fullName} (Age: {age}) 
                        </p>
                        <div className="flex flex-col mt-1 text-sm text-gray-600 dark:text-gray-400">
                           <span>Email: {email}</span>
                           <span>Mobile: {mobileNumber}</span>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Date: {date}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Time: {time}</p>
                    {session.status === 'cancelled' && session.cancellationReason && (
                        <p className="text-xs text-red-500 mt-1">Reason: {session.cancellationReason}</p>
                    )}
                    {showStartButton && (
                        <Button
                            size="sm"
                            className="mt-2 bg-teal-600 hover:bg-teal-700"
                            disabled={!isStartTimeReached(getScheduledDateTimeString())}
                            onClick={() => window.open(session.sessionUrl, '_blank')}
                        >
                            <PlayCircle className="w-4 h-4 mr-1.5" />
                            Start
                        </Button>
                    )}
                    {showCancelButton && (
                        <Button
                            size="sm"
                            variant="destructive"
                            className="mt-2 ml-2"
                            // disabled={!canCancelSession(getScheduledDateTimeString()) || cancelMutation.isPending}
                            disabled={cancelMutation.isPending}
                            onClick={() => handleCancel(session._id)}
                        >
                            <X className="w-4 h-4 mr-1.5" />
                            {cancelMutation.isPending ? 'Cancelling...' : 'Cancel'}
                        </Button>
                    )}
                    <div className="mt-2 flex flex-col sm:flex-row gap-2">
                        <Button
                            size="sm"
                            variant="outline"
                            className="w-full sm:w-auto"
                            onClick={() => router.push(`/specialist/patient-ai-profile/${session.consultation?._id || session._id}`)}
                        >
                            View AI Profile
                        </Button>
                        <Button
                            size="sm"
                            variant="outline"
                            className="w-full sm:w-auto"
                            onClick={() => handleDownloadPDF(session.consultation?._id || session._id, fullName)}
                            disabled={isDownloadingId === (session.consultation?._id || session._id)}
                        >
                            {isDownloadingId === (session.consultation?._id || session._id) ? (
                                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            ) : (
                                <Download className="w-4 h-4 mr-1" />
                            )}
                            Download PDF
                        </Button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Welcome Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    Welcome, {user?.firstName} {user?.lastName}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Here's an overview of your appointments and patient consultations.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Stats cards remain the same */}
            </div>

            {/* My Appointments */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">My Sessions</CardTitle>
                    <CardDescription>View your scheduled , in-progress and completed sessions</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs defaultValue="scheduled" className="w-full">
                        <TabsList className="grid w-full grid-cols-4 mb-6">
                            <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
                            <TabsTrigger value="in-progress">In-progress</TabsTrigger>
                            <TabsTrigger value="completed">Completed</TabsTrigger>
                            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
                        </TabsList>

                        {/* Scheduled Sessions */}
                        <TabsContent value="scheduled" className="space-y-4">
                            {scheduledLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
                                </div>
                            ) : scheduledSessions.length === 0 ? (
                                <div className="text-center py-8">
                                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-500">No scheduled sessions</p>
                                </div>
                            ) : (
                                <>
                                    {scheduledSessions.map((session) => (
                                        <SessionCard key={session._id} session={session} showStartButton showCancelButton />
                                    ))}
                                    {/* Pagination */}
                                    {scheduledPagination.pages > 1 && (
                                         <div className="flex items-center justify-between mt-4">
                                             <p className="text-sm text-gray-600">
                                                 Page {scheduledPage} of {scheduledPagination.pages}
                                             </p>
                                             <div className="flex gap-2">
                                                 <Button
                                                     variant="outline"
                                                     size="sm"
                                                     onClick={() => setScheduledPage(scheduledPage - 1)}
                                                     disabled={scheduledPage <= 1}
                                                 >
                                                     Previous
                                                 </Button>
                                                 <Button
                                                     variant="outline"
                                                     size="sm"
                                                     onClick={() => setScheduledPage(scheduledPage + 1)}
                                                     disabled={scheduledPage >= scheduledPagination.pages}
                                                 >
                                                     Next
                                                 </Button>
                                             </div>
                                         </div>
                                    )}
                                </>
                            )}
                        </TabsContent>
                        
                        {/* In-progress Sessions */}
                        <TabsContent value="in-progress" className="space-y-4">
                            {inProgressLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
                                </div>
                            ) : inProgressSessions.length === 0 ? (
                                <div className="text-center py-8">
                                    <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-500">No sessions in progress</p>
                                </div>
                            ) : (
                                <>
                                    {inProgressSessions.map((session) => (
                                        <SessionCard key={session._id} session={session} showStartButton showCancelButton/>
                                    ))}
                                    {/* Pagination */}
                                    {inProgressPagination.pages > 1 && (
                                         <div className="flex items-center justify-between mt-4">
                                         <p className="text-sm text-gray-600">
                                             Page {inProgressPage} of {inProgressPagination.pages}
                                         </p>
                                         <div className="flex gap-2">
                                             <Button
                                                 variant="outline"
                                                 size="sm"
                                                 onClick={() => setInProgressPage(inProgressPage - 1)}
                                                 disabled={inProgressPage <= 1}
                                             >
                                                 Previous
                                             </Button>
                                             <Button
                                                 variant="outline"
                                                 size="sm"
                                                 onClick={() => setInProgressPage(inProgressPage + 1)}
                                                 disabled={inProgressPage >= inProgressPagination.pages}
                                             >
                                                 Next
                                             </Button>
                                         </div>
                                     </div>
                                    )}
                                </>
                            )}
                        </TabsContent>

                        {/* Completed Sessions */}
                        <TabsContent value="completed" className="space-y-4">
                            {completedLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
                                </div>
                            ) : completedSessions.length === 0 ? (
                                <div className="text-center py-8">
                                    <CheckCircle2 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-500">No completed sessions</p>
                                </div>
                            ) : (
                                <>
                                    {completedSessions.map((session) => (
                                        <SessionCard key={session._id} session={session} />
                                    ))}
                                    {/* Pagination */}
                                    {completedPagination.pages > 1 && (
                                        <div className="flex items-center justify-between mt-4">
                                        <p className="text-sm text-gray-600">
                                            Page {completedPage} of {completedPagination.pages}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCompletedPage(completedPage - 1)}
                                                disabled={completedPage <= 1}
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCompletedPage(completedPage + 1)}
                                                disabled={completedPage >= completedPagination.pages}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                    )}
                                </>
                            )}
                        </TabsContent>

                        {/* Cancelled Sessions */}
                        <TabsContent value="cancelled" className="space-y-4">
                            {cancelledLoading ? (
                                <div className="flex justify-center py-8">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600" />
                                </div>
                            ) : cancelledSessions.length === 0 ? (
                                <div className="text-center py-8">
                                    <Ban className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-gray-500">No cancelled sessions</p>
                                </div>
                            ) : (
                                <>
                                    {cancelledSessions.map((session) => (
                                        <SessionCard key={session._id} session={session} />
                                    ))}
                                    {/* Pagination */}
                                    {cancelledPagination.pages > 1 && (
                                        <div className="flex items-center justify-between mt-4">
                                            <p className="text-sm text-gray-600">
                                                Page {cancelledPage} of {cancelledPagination.pages}
                                            </p>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setCancelledPage(cancelledPage - 1)}
                                                    disabled={cancelledPage <= 1}
                                                >
                                                    Previous
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setCancelledPage(cancelledPage + 1)}
                                                    disabled={cancelledPage >= cancelledPagination.pages}
                                                >
                                                    Next
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            {/* Appointment Requests */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">Appointment Requests</CardTitle>
                    <CardDescription>
                        Review and accept new consultation requests from patients
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {pendingLoading ? (
                        <div className="flex justify-center py-8">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
                        </div>
                    ) : pendingConsultations.length === 0 ? (
                        <div className="text-center py-8">
                            <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-500">No pending appointment requests</p>
                        </div>
                    ) : (
                        <>
                            <div className="space-y-4">
                                {pendingConsultations.map((consultation) => (
                                    <div
                                        key={consultation._id}
                                        className="flex max-md:flex-col max-md:gap-2 md:items-center justify-between p-4 bg-white border border-gray-200 rounded-lg"
                                    >
                                        <div className="flex items-center gap-4">
                                            <Avatar className="w-12 h-12">
                                                <AvatarFallback className="bg-teal-100 text-teal-700">
                                                    {consultation.fullName?.charAt(0)?.toUpperCase() || 'P'}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    {consultation.fullName} 
                                                </p>
                                                <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="w-3 h-3" />
                                                        {formatDate(consultation.scheduledDate)}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {formatTime12Hour(consultation.scheduledTime)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => handleReject(consultation._id)}
                                                disabled={rejectMutation.isPending}
                                            >
                                                <X className="w-4 h-4 mr-1" />
                                                Reject
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="bg-teal-600 hover:bg-teal-700"
                                                onClick={() => handleAccept(consultation._id)}
                                                disabled={acceptMutation.isPending}
                                            >
                                                <Check className="w-4 h-4 mr-1" />
                                                Accept
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pagination */}
                            {pendingPagination.pages > 1 && (
                                <div className="flex items-center justify-between mt-4">
                                    <p className="text-sm text-gray-600">
                                        Page {pendingPage} of {pendingPagination.pages}
                                    </p>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPendingPage(pendingPage - 1)}
                                            disabled={pendingPage <= 1}
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setPendingPage(pendingPage + 1)}
                                            disabled={pendingPage >= pendingPagination.pages}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
