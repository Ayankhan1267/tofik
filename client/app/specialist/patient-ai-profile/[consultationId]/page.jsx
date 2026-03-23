'use client'

import { useParams, useRouter } from 'next/navigation'
import { useConsultationDetails } from '@/hooks/useConsultations'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import AIAnalysisDisplay from '@/components/specialist/AIAnalysisDisplay'

export default function SpecialistPatientAIProfilePage() {
    const params = useParams()
    const router = useRouter()
    const { consultationId } = params
    const { data, isLoading, isError, error } = useConsultationDetails(consultationId)

    const patient = data?.consultation?.user
    const consultationNumber = data?.consultation?.consultationNumber
    const skinProfile = data?.skinProfile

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

    const hasAiData = skinProfile?.aiExtractedData || (skinProfile?.aiRecommendations && skinProfile.aiRecommendations.length > 0)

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
            <div className="flex items-center gap-4 bg-white p-6 rounded-lg border shadow-sm">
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
                </div>
            </div>

            {/* AI Display */}
            {skinProfile && hasAiData ? (
                <AIAnalysisDisplay 
                    aiData={skinProfile.aiExtractedData} 
                    aiRecommendations={skinProfile.aiRecommendations} 
                />
            ) : (
                <div className="text-center py-10 bg-white rounded-lg border shadow-sm">
                    <p className="text-gray-600">No AI profile data available for this consultation.</p>
                </div>
            )}
        </div>
    )
}
