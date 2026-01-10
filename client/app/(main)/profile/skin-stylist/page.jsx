'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, Video } from 'lucide-react'
import { useUserConsultations, useUserSessions } from '@/hooks/useConsultations'
import { format } from 'date-fns'

const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
        return format(new Date(dateString), 'dd-MM-yyyy');
    } catch (error) {
        console.error('Invalid date string:', dateString, error);
        return 'Invalid Date';
    }
};

const formatTime12Hour = (timeString) => {
    if (!timeString) return 'N/A';
    try {
        const [hours, minutes] = timeString.split(':');
        const h = parseInt(hours, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const displayHour = h % 12 || 12;
        return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    } catch (error) {
        console.error('Invalid time string:', timeString, error);
        return 'Invalid Time';
    }
};

const TabButton = ({ isActive, onClick, children }) => (
    <button
        onClick={onClick}
        className={`flex-1 py-3 px-4 text-sm font-medium rounded-lg transition-colors duration-200 ${
            isActive
                ? 'bg-[#D4F2F4] text-teal-800 border border-teal-200'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
        }`}>
        {children}
    </button>
)

const NoData = ({ title, message }) => (
    <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
        <div className="text-gray-400 mb-4">
            <Calendar className="mx-auto h-12 w-12" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600">{message}</p>
    </div>
)

const StartButton = ({ scheduledTime, sessionUrl }) => {
    const [canStart, setCanStart] = useState(false);

    useEffect(() => {
        const isStartTimeReached = () => {
            if (!scheduledTime) return false;
            try {
                const appointmentDateTime = new Date(scheduledTime);
                // Allow starting a few minutes early, e.g., 5 minutes
                return new Date().getTime() >= appointmentDateTime.getTime() - 5 * 60 * 1000;
            } catch {
                return false;
            }
        };

        // Set the initial state on the client after hydration
        setCanStart(isStartTimeReached());

        // Set up an interval to re-check the time every minute
        const interval = setInterval(() => {
            setCanStart(isStartTimeReached());
        }, 60000);

        // Clean up the interval on component unmount
        return () => clearInterval(interval);
    }, [scheduledTime]);

    return (
        <Button
            size="sm"
            disabled={!canStart}
            onClick={() => window.open(sessionUrl, '_blank')}
            className="bg-primary hover:bg-primary/90 text-white w-full lg:w-auto"
            title={!canStart ? `Available at ${formatTime12Hour(scheduledTime?.split('T')[1])}` : 'Start Session'}>
            <Video className="h-4 w-4 mr-2" />
            Start now
        </Button>
    )
}

const ConsultationCard = ({ consultation }) => {
    const date = formatDate(consultation.scheduledDate)
    const time = formatTime12Hour(consultation.scheduledTime)

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-4 lg:p-6 hover:shadow-sm transition-shadow duration-200">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start space-x-4 mb-4 lg:mb-0">
                    <div className="relative w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden bg-gray-100">
                        <Image
                            src={consultation.images[0]?.url || '/images/avatar.png'}
                            alt={consultation.fullName}
                            fill
                            className="object-cover"
                        />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900 text-lg">
                            Consultation #{consultation.consultationNumber}
                        </h3>
                        <p className="text-sm text-gray-600">
                            Requested by: {consultation.fullName} {consultation.lastName}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Status: Pending Specialist Acceptance</p>
                    </div>
                </div>

                <div className="flex flex-col lg:items-end gap-3">
                    <div className="text-left lg:text-right">
                        <p className="text-sm text-gray-600">Requested Date: {date}</p>
                        <p className="text-sm text-gray-600">Requested Time: {time}</p>
                    </div>
                    <Button variant="outline" size="sm" className="cursor-not-allowed">
                        Awaiting Confirmation
                    </Button>
                </div>
            </div>
        </div>
    )
}

const SessionCard = ({ session, isPending = false }) => {
    // Use the reliable, nested consultation data
    const date = formatDate(session.consultation?.scheduledDate)
    const time = formatTime12Hour(session.consultation?.scheduledTime)

    // Construct the correct local datetime string for the 'Start' button logic
    const getScheduledDateTimeString = () => {
        const dateStr = session.consultation?.scheduledDate;
        const timeStr = session.consultation?.scheduledTime;
        if (!dateStr || !timeStr) return null;

        const datePart = dateStr.substring(0, 10); // "YYYY-MM-DD"
        return `${datePart}T${timeStr}:00`; // "YYYY-MM-DDTHH:mm:00"
    }

    return (
        <div className="bg-white border border-gray-200 rounded-lg p-4 lg:p-6 hover:shadow-sm transition-shadow duration-200">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start space-x-4 mb-4 lg:mb-0">
                    <div className="relative w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden bg-gray-100">
                        <Image
                            src={session.specialist?.profilePhoto || '/images/avatar.png'}
                            alt={session.specialist?.name || 'Specialist'}
                            fill
                            className="object-cover"
                        />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900 text-lg">{session.specialist?.name}</h3>
                        <h3 className="font-semibold text-gray-900 text-xs">{session.consultation?.consultationNumber}</h3>
                        <p className="text-sm text-gray-600">Skin Specialist</p>
                    </div>
                </div>

                <div className="flex flex-col lg:items-end gap-3">
                    <div className="text-left lg:text-right">
                        <p className="text-sm text-gray-600">Date: {date}</p>
                        <p className="text-sm text-gray-600">Time: {time}</p>
                        {session.status === 'cancelled' && session.cancellationReason && (
                            <p className="text-xs text-red-500 mt-1">Reason: {session.cancellationReason}</p>
                        )}
                    </div>

                    <div className="flex flex-col lg:flex-row space-y-2 lg:space-y-0 lg:space-x-2">
                        {session.status === 'scheduled' || session.status === 'in_progress' ? (
                            <StartButton scheduledTime={getScheduledDateTimeString()} sessionUrl={session.sessionUrl} />
                        ) 
                        // : session.status === 'completed' ? (
                        //     <Button size="sm" className="bg-primary hover:bg-primary/90 text-white w-full lg:w-auto">
                        //         Book Again
                        //     </Button>
                        // ) 
                        : null}
                    </div>
                </div>
            </div>
        </div>
    )
}

const SkinStylistPage = () => {
    const [activeTab, setActiveTab] = useState('upcoming')
    const [page, setPage] = useState(1)

    const commonQueryParams = { page, limit: 10 }

    const {
        data: upcomingData,
        isLoading: isUpcomingLoading,
        isFetching: isUpcomingFetching
    } = useUserSessions({
        ...commonQueryParams,
        status: 'scheduled',
        enabled: activeTab === 'upcoming'
    })

    const {
        data: inProgressData,
        isLoading: isInProgressLoading,
        isFetching: isInProgressFetching
    } = useUserSessions({
        ...commonQueryParams,
        status: 'in_progress',
        enabled: activeTab === 'in-progress'
    })

    const {
        data: pendingData,
        isLoading: isPendingLoading,
        isFetching: isPendingFetching
    } = useUserConsultations({
        ...commonQueryParams,
        status: 'pending',
        enabled: activeTab === 'pending'
    })

    const {
        data: completedData,
        isLoading: isCompletedLoading,
        isFetching: isCompletedFetching
    } = useUserSessions({
        ...commonQueryParams,
        status: 'completed',
        enabled: activeTab === 'completed'
    })

    const {
        data: cancelledData,
        isLoading: isCancelledLoading,
        isFetching: isCancelledFetching
    } = useUserSessions({
        ...commonQueryParams,
        status: 'cancelled',
        enabled: activeTab === 'cancelled'
    })

    const handleTabClick = (tab) => {
        setActiveTab(tab)
        setPage(1)
    }

    const isLoading =
        isPendingLoading || isUpcomingLoading || isInProgressLoading || isCompletedLoading || isCancelledLoading || isPendingFetching || isUpcomingFetching || isInProgressFetching || isCompletedFetching || isCancelledFetching

    const renderContent = () => {
        if (isLoading && page === 1) {
            return (
                <div className="flex justify-center items-center py-16">
                    <p className="text-gray-600">Loading...</p>
                </div>
            )
        }

        switch (activeTab) {
            case 'upcoming':
                const upcomingSessions = upcomingData?.sessions || []
                return upcomingSessions.length > 0 ? (
                    upcomingSessions.map((s) => <SessionCard key={s._id} session={s} />)
                ) : (
                    <NoData title="No Upcoming Appointments" message="Book a consultation with our skin experts." />
                )
            case 'in-progress':
                const inProgressSessions = inProgressData?.sessions || []
                return inProgressSessions.length > 0 ? (
                    inProgressSessions.map((s) => <SessionCard key={s._id} session={s} />)
                ) : (
                    <NoData title="No In-Progress Sessions" message="Your active sessions will appear here." />
                )
            case 'pending':
                const pendingConsultations = pendingData?.consultations || []
                return pendingConsultations.length > 0 ? (
                    pendingConsultations.map((c) => <ConsultationCard key={c._id} consultation={c} />)
                ) : (
                    <NoData title="No Pending Consultations" message="Your new consultation requests will appear here." />
                )
            case 'completed':
                const completedSessions = completedData?.sessions || []
                return completedSessions.length > 0 ? (
                    completedSessions.map((s) => <SessionCard key={s._id} session={s} />)
                ) : (
                    <NoData title="No Completed Appointments" message="Your past consultations will appear here." />
                )
            case 'cancelled':
                const cancelledSessions = cancelledData?.sessions || []
                return cancelledSessions.length > 0 ? (
                    cancelledSessions.map((s) => <SessionCard key={s._id} session={s} />)
                ) : (
                    <NoData title="No Cancelled Appointments" message="Your cancelled consultations will appear here." />
                )
            default:
                return null
        }
    }

    const dataMap = {
        upcoming: upcomingData,
        'in-progress': inProgressData,
        pending: pendingData,
        completed: completedData,
        cancelled: cancelledData
    }

    const hasMore = dataMap[activeTab]?.pagination?.pages > page

    return (
        <div className="p-4 lg:p-6">
            <div className="mb-6">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
                    <TabButton isActive={activeTab === 'upcoming'} onClick={() => handleTabClick('upcoming')}>
                        Upcoming
                    </TabButton>
                    <TabButton isActive={activeTab === 'in-progress'} onClick={() => handleTabClick('in-progress')}>
                        In-progress
                    </TabButton>
                    <TabButton isActive={activeTab === 'pending'} onClick={() => handleTabClick('pending')}>
                        Pending
                    </TabButton>
                    <TabButton isActive={activeTab === 'completed'} onClick={() => handleTabClick('completed')}>
                        Completed
                    </TabButton>
                    <TabButton isActive={activeTab === 'cancelled'} onClick={() => handleTabClick('cancelled')}>
                        Cancelled
                    </TabButton>
                </div>
            </div>

            <div className="space-y-4">{renderContent()}</div>

            {hasMore && (
                <div className="mt-6 text-center">
                    <Button onClick={() => setPage(page + 1)} disabled={isLoading}>
                        {isLoading ? 'Loading...' : 'Load More'}
                    </Button>
                </div>
            )}
        </div>
    )
}

export default SkinStylistPage