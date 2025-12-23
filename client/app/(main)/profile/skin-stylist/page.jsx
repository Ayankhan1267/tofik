'use client'
import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, Video } from 'lucide-react'
import { useUserConsultations, useUserSessions } from '@/hooks/useConsultations'
import { format, isFuture } from 'date-fns'

const formatDateTime = (dateString) => {
    if (!dateString) return { date: 'N/A', time: 'N/A' }
    try {
        const date = new Date(dateString)
        return {
            date: format(date, 'dd-MM-yyyy'),
            time: format(date, 'p')
        }
    } catch (error) {
        console.error('Invalid date string:', dateString, error)
        return { date: 'Invalid Date', time: 'Invalid Time' }
    }
}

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
    const canStart = !isFuture(new Date(scheduledTime))

    return (
        <Button
            size="sm"
            disabled={!canStart}
            onClick={() => window.open(sessionUrl, '_blank')}
            className="bg-primary hover:bg-primary/90 text-white w-full lg:w-auto"
            title={!canStart ? `Available at ${formatDateTime(scheduledTime).time}` : 'Start Session'}>
            <Video className="h-4 w-4 mr-2" />
            Start now
        </Button>
    )
}

const ConsultationCard = ({ consultation }) => {
    const { date, time } = formatDateTime(consultation.scheduledDate)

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
                        <p className="text-sm text-gray-600">Requested Time: {consultation.scheduledTime}</p>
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
    const { date, time } = formatDateTime(session.scheduledStartTime)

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
                        <p className="text-sm text-gray-600">Skin Specialist</p>
                    </div>
                </div>

                <div className="flex flex-col lg:items-end gap-3">
                    <div className="text-left lg:text-right">
                        <p className="text-sm text-gray-600">Date: {date}</p>
                        <p className="text-sm text-gray-600">Time: {time}</p>
                    </div>

                    <div className="flex flex-col lg:flex-row space-y-2 lg:space-y-0 lg:space-x-2">
                        {session.status === 'scheduled' || session.status === 'in_progress' ? (
                            <StartButton scheduledTime={session.scheduledStartTime} sessionUrl={session.sessionUrl} />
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

    const handleTabClick = (tab) => {
        setActiveTab(tab)
        setPage(1)
    }

    const isLoading =
        isPendingLoading || isUpcomingLoading || isInProgressLoading || isCompletedLoading || isPendingFetching || isUpcomingFetching || isInProgressFetching || isCompletedFetching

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
            default:
                return null
        }
    }

    const dataMap = {
        upcoming: upcomingData,
        'in-progress': inProgressData,
        pending: pendingData,
        completed: completedData
    }

    const hasMore = dataMap[activeTab]?.pagination?.pages > page

    return (
        <div className="p-4 lg:p-6">
            <div className="mb-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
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