'use client'

import { useParams } from 'next/navigation'
import { useConsultationDetails } from '@/hooks/useConsultations'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import UpdateSkinProfile from '@/components/specialist/UpdateSkinProfile'
import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import { useState } from 'react'
import generateSpecialistSkinProfilePDF from '@/components/specialist/SpecialistSkinProfilePDF'

export default function UpdateSkinProfilePage() {
    const params = useParams()
    const { consultationId } = params
    const { data, isLoading, isError, error } = useConsultationDetails(consultationId)
    const [isDownloading, setIsDownloading] = useState(false)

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
            </div>
        )
    }

    const handleDownloadPDF = async () => {
        if (!data) return
        setIsDownloading(true)
        try {
            const patientName = data.consultation?.fullName || 'Patient'
            await generateSpecialistSkinProfilePDF(
                data,
                null, 
                `${patientName.replace(/\s/g, '_')}_SkinProfile.pdf`
            )
        } catch (err) {
            console.error("Error generating PDF:", err)
        } finally {
            setIsDownloading(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                    <AvatarImage src={patient?.profilePhoto} />
                    <AvatarFallback className="text-xl">
                        {patient?.firstName?.charAt(0)}
                        {patient?.lastName?.charAt(0)}
                    </AvatarFallback>
                </Avatar>
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                        {data?.consultation.fullName}
                    </h1>
                    <p className="text-gray-500">
                        Consultation ID: {consultationNumber}
                    </p>
                </div>
                </div> {/* Close the gap-4 container */}
                <div>
                    <Button 
                        onClick={handleDownloadPDF} 
                        disabled={isDownloading}
                        variant="outline"
                        className="flex items-center gap-2"
                    >
                        {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                        {isDownloading ? 'Generating PDF...' : 'Download PDF'}
                    </Button>
                </div>
            </div>

            {/* Form */}
            {skinProfile ? (
                <UpdateSkinProfile skinProfile={skinProfile} />
            ) : (
                <div className="text-center py-10">
                    <p className="text-gray-600">No skin profile data available for this consultation.</p>
                </div>
            )}
        </div>
    )
}
