'use client'

import { useParams, useRouter } from 'next/navigation'
import { useConsultationDetails } from '@/hooks/useConsultations'
import { useMarkSkinProfileReviewed } from '@/hooks/useConsultations'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, CheckCircle, Loader2 } from 'lucide-react'
import AIAnalysisDisplay from '@/components/specialist/AIAnalysisDisplay'

const statusConfig = {
    pending: { label: 'Pending Analysis', variant: 'secondary' },
    ai_analyzed: { label: 'AI Analyzed', variant: 'default' },
    specialist_reviewed: { label: 'Specialist Reviewed', variant: 'success' },
}

export default function SpecialistPatientAIProfilePage() {
    const params = useParams()
    const router = useRouter()
    const { consultationId } = params
    const { data, isLoading, isError, error } = useConsultationDetails(consultationId)
    const markReviewedMutation = useMarkSkinProfileReviewed()

    const patient = data?.consultation?.user
    const consultationNumber = data?.consultation?.consultationNumber
    const skinProfile = data?.skinProfile
    const status = skinProfile?.analysisStatus || 'pending'
    const statusInfo = statusConfig[status] || statusConfig.pending

    const handleMarkReviewed = () => {
        if (!skinProfile?._id) return
        markReviewedMutation.mutate({
            skinProfileId: skinProfile._id,
            consultationId
        })
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-teal-600" />
            </div>
        )
    }

    if (isError) {
        return (
            <div className="text-red-500 text-center py-10">
                <h2 className="text-xl font-semibold">Error</h2>
                <p>{error?.message || 'Failed to load consultation details.'}</p>
                <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
            </div>
        )
    }

    const hasAiData = skinProfile?.aiExtractedData ||
        (skinProfile?.aiRecommendations?.length > 0) ||
        skinProfile?.cameraAnalysis ||
        skinProfile?.userQuizData

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <h1 className="text-2xl font-bold text-gray-900">
                    Patient AI Profile
                </h1>
            </div>

            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-lg border shadow-sm">
                <div className="flex items-center gap-4">
                    <Avatar className="h-16 w-16">
                        <AvatarImage src={patient?.profilePhoto} />
                        <AvatarFallback className="text-xl">
                            {patient?.firstName?.charAt(0) || data?.consultation?.fullName?.charAt(0) || 'U'}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            {data?.consultation?.fullName}
                        </h2>
                        <p className="text-gray-500 mt-1">
                            Consultation ID: {consultationNumber}
                        </p>
                        <div className="mt-2">
                            <Badge
                                variant={statusInfo.variant === 'success' ? 'default' : statusInfo.variant}
                                className={statusInfo.variant === 'success' ? 'bg-green-100 text-green-800 border-green-300' : ''}
                            >
                                {statusInfo.label}
                            </Badge>
                        </div>
                    </div>
                </div>

                {status !== 'specialist_reviewed' && skinProfile && (
                    <Button
                        onClick={handleMarkReviewed}
                        disabled={markReviewedMutation.isPending}
                        className="bg-teal-600 hover:bg-teal-700 text-white"
                    >
                        {markReviewedMutation.isPending ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <CheckCircle className="mr-2 h-4 w-4" />
                        )}
                        Mark as Specialist Reviewed
                    </Button>
                )}
            </div>

            {/* AI Display */}
            {skinProfile && hasAiData ? (
                <AIAnalysisDisplay
                    aiData={skinProfile.aiExtractedData}
                    aiRecommendations={skinProfile.aiRecommendations}
                    cameraAnalysis={skinProfile.cameraAnalysis}
                    userQuizData={skinProfile.userQuizData}
                />
            ) : (
                <div className="text-center py-10 bg-white rounded-lg border shadow-sm">
                    <p className="text-gray-600">No AI profile data available for this consultation.</p>
                </div>
            )}
        </div>
    )
}
