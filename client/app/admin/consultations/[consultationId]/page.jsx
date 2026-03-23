'use client'

import { useParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Loader2, User, Mail, Phone, Stethoscope, Clock } from 'lucide-react'
import { useAdminConsultationDetails } from '@/hooks/useConsultations'
import AIAnalysisDisplay from '@/components/specialist/AIAnalysisDisplay'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useState } from 'react'
import { TransferConsultationDialog } from '@/components/admin/TransferConsultationDialog'
import { MoreHorizontal } from 'lucide-react'

// Helper to format keys like 'skinType' to 'Skin Type'
const formatLabel = (key) => {
    if (!key) return ''
    const result = key.replace(/([A-Z])/g, ' $1')
    return result.charAt(0).toUpperCase() + result.slice(1)
}

// A component for displaying routine steps
const RoutineStepDisplay = ({ step }) => {
    return (
        <div className="rounded-md border p-3 flex items-start gap-3 bg-white">
            <div className="shrink-0 text-gray-500 font-medium text-sm">Step {step.step}:</div>
            <div className="grow">
                <p className="font-semibold text-gray-900">{step.productType}</p>
                <p className="text-sm text-gray-600">{step.description}</p>
                {step.recommendedProduct && (
                    <p className="text-xs text-gray-500 mt-1">
                        Recommended: <span className="font-medium">{step.recommendedProduct.name}</span>
                    </p>
                )}
            </div>
        </div>
    );
};

export default function AdminConsultationDetailsPage() {
    const params = useParams()
    const { consultationId } = params

    const { data, isLoading, isError, error } = useAdminConsultationDetails(consultationId)

    const consultation = data?.consultation
    const skinProfile = data?.skinProfile

    const patient = consultation?.user
    const consultationNumber = consultation?.consultationNumber
    const assignedSpecialist = consultation?.assignedSpecialist

    const [isGeneratingCompletePDF, setIsGeneratingCompletePDF] = useState(false);
    const [isGeneratingSpecialistPDF, setIsGeneratingSpecialistPDF] = useState(false);
    const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false);

    // Patient name fallback logic
    const patientFullName = consultation?.fullName || (patient?.firstName && patient?.lastName ? `${patient.firstName} ${patient.lastName}` : patient?.firstName || patient?.lastName || 'N/A');

    // Helper for avatar initials
    const getPatientInitials = (consultation) => {
        if (consultation.fullName) return consultation.fullName.charAt(0).toUpperCase();
        if (consultation.user?.firstName) return consultation.user.firstName.charAt(0).toUpperCase();
        return 'N';
    };

    // Logo URL for PDF - assuming it's accessible directly
    const logoUrl = '/images/logo.png'; 

    const handleDownloadCompletePDF = async () => {
        setIsGeneratingCompletePDF(true);
        try {
            await generateSkinProfilePDF({consultation, skinProfile}, 'complete', logoUrl, `${patientFullName.replace(/\s/g, '_')}_SkinProfile_Complete.pdf`);
        } catch (err) {
            console.error("Error generating complete PDF:", err);
            alert("Failed to generate complete PDF. Please try again.");
        } finally {
            setIsGeneratingCompletePDF(false);
        }
    };

    const handleDownloadSpecialistPDF = async () => {
        setIsGeneratingSpecialistPDF(true);
        try {
            await generateSkinProfilePDF({consultation, skinProfile}, 'specialistOnly', logoUrl, `${patientFullName.replace(/\s/g, '_')}_SkinProfile_Specialist.pdf`);
        } catch (err) {
            console.error("Error generating specialist PDF:", err);
            alert("Failed to generate specialist PDF. Please try again.");
        } finally {
            setIsGeneratingSpecialistPDF(false);
        }
    };


    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="h-16 w-16 animate-spin text-teal-600" />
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
    
    // Fallback if no consultation is found
    if (!consultation) {
        return (
            <div className="text-center py-10">
                <h2 className="text-xl font-semibold text-gray-800">Consultation Not Found</h2>
                <p className="text-gray-600">The consultation details could not be loaded or do not exist.</p>
            </div>
        )
    }

    const getSpecialistSkinDetails = (data) => {
        if (!data) {
            return [];
        }

        let items = [];

        // New format: data is { customFields: [ {key, value}, ... ] }
        if (data.customFields && Array.isArray(data.customFields)) {
            items = data.customFields;
        }
        // Old format: data is { key: value, ... }
        else if (typeof data === 'object' && !Array.isArray(data)) {
            items = Object.entries(data).map(([key, value]) => ({ key, value }));
        }

        return items
            .filter(item => {
                // Ignore internal fields
                if (['_id', 'updatedAt', 'updatedBy', '__v', 'customFields'].includes(item.key)) {
                    return false;
                }
                // Ignore items where value is an empty array
                if (Array.isArray(item.value) && item.value.length === 0) {
                    return false;
                }
                 // Ignore items with empty/nullish value for cleaner display
                if (item.value === null || item.value === undefined || item.value === '') {
                    return false;
                }
                return true;
            })
            // The map function needs [key, value] tuples
            .map(item => [item.key, item.value]);
    };
    const specialistSkinDetailsToDisplay = getSpecialistSkinDetails(skinProfile?.specialistUpdatedData);

    const specialistSkinRoutine = skinProfile?.skinRoutine;

    return (
        <div className="space-y-6 bg-gray-50 p-6 rounded-lg shadow-inner">
            {/* Page Header - Patient & Specialist Info */}
            <Card>
                <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between space-y-4 md:space-y-0">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16 shrink-0">
                            <AvatarImage src={patient?.profilePhoto} />
                            <AvatarFallback className="text-xl">
                                {getPatientInitials(consultation)}
                            </AvatarFallback>
                        </Avatar>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 wrap-break-words">
                                {patientFullName}
                            </h1>
                            <p className="text-gray-500 text-sm">
                                Consultation ID: {consultationNumber}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                                <Badge variant="default" className="capitalize">{consultation.status}</Badge>
                                {(consultation.status === 'pending' || consultation.status === 'accepted') && (
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => setIsTransferDialogOpen(true)}
                                        className="h-7 text-xs border-teal-600 text-teal-600 hover:bg-teal-50"
                                    >
                                        Transfer
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                    {assignedSpecialist && (
                        <div className="flex flex-col items-start md:items-end max-md:gap-2 text-left md:text-right">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                                <Stethoscope className="w-5 h-5 text-teal-600" />
                                {assignedSpecialist.name}
                            </h2>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                                <Mail className="w-4 h-4 text-gray-500" />
                                {assignedSpecialist.email}
                            </p>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                                <Phone className="w-4 h-4 text-gray-500" />
                                {assignedSpecialist.phoneNumber}
                            </p>
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                                <Clock className="w-4 h-4 text-gray-500" />
                                Assigned: {format(new Date(consultation.acceptedAt), 'MMM dd, yyyy h:mm a')}
                            </p>
                        </div>
                    )}
                </CardHeader>
                <CardContent className="space-y-2">
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-500" />
                        Email: {patient?.email || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        Phone: {patient?.phoneNumber || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-500" />
                        Age: {consultation.age || 'N/A'}
                    </p>
                    <p className="text-sm text-gray-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        Consultation Scheduled: {format(new Date(consultation.scheduledDate), 'MMM dd, yyyy')} at {consultation.scheduledTime}
                    </p>
                </CardContent>
            </Card>

            {/* Download Buttons */}
            <div className="flex flex-wrap gap-4 pt-4">
                <Button 
                    className="bg-teal-600 hover:bg-teal-700 text-white"
                    onClick={handleDownloadCompletePDF}
                    disabled={isGeneratingCompletePDF}
                >
                    {isGeneratingCompletePDF && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Download Complete Skin Profile PDF
                </Button>
                <Button 
                    variant="outline" 
                    className="border-teal-600 text-teal-600 hover:bg-teal-50"
                    onClick={handleDownloadSpecialistPDF}
                    disabled={isGeneratingSpecialistPDF}
                >
                    {isGeneratingSpecialistPDF && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Download Skin Profile by Specialist PDF
                </Button>
            </div>

            {/* AI Generated Details & Recommendations */}
            {skinProfile?.aiExtractedData && (
                <AIAnalysisDisplay
                    aiData={skinProfile.aiExtractedData}
                    aiRecommendations={skinProfile.aiRecommendations}
                />
            )}
            
            {/* Specialist Updated Skin Details */}
            {specialistSkinDetailsToDisplay.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle>Specialist's Skin Details</CardTitle>
                        <CardDescription>Details updated by the assigned specialist.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {specialistSkinDetailsToDisplay.map(([key, value]) => (
                            <div key={key} className="flex flex-col">
                                <span className="text-sm font-medium text-gray-500">{formatLabel(key)}</span>
                                <span className="text-md font-semibold text-gray-800">
                                    {Array.isArray(value) ? value.join(', ') : String(value)}
                                </span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            )}

            {/* Specialist Updated Skin Routine */}
            {specialistSkinRoutine && (specialistSkinRoutine.morning.length > 0 || specialistSkinRoutine.evening.length > 0 || specialistSkinRoutine.night.length > 0) && (
                <Card>
                    <CardHeader>
                        <CardTitle>Specialist's Routine</CardTitle>
                        <CardDescription>Skincare routine recommended by the assigned specialist.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {specialistSkinRoutine.morning.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-lg text-gray-800 mb-3">Morning Routine</h4>
                                <div className="space-y-3">
                                    {specialistSkinRoutine.morning.map((step, index) => (
                                        <RoutineStepDisplay key={index} step={step} />
                                    ))}
                                </div>
                            </div>
                        )}
                        {specialistSkinRoutine.evening.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-lg text-gray-800 mb-3">Evening Routine</h4>
                                <div className="space-y-3">
                                    {specialistSkinRoutine.evening.map((step, index) => (
                                        <RoutineStepDisplay key={index} step={step} />
                                    ))}
                                </div>
                            </div>
                        )}
                        {specialistSkinRoutine.night.length > 0 && (
                            <div>
                                <h4 className="font-semibold text-lg text-gray-800 mb-3">Night Routine</h4>
                                <div className="space-y-3">
                                    {specialistSkinRoutine.night.map((step, index) => (
                                        <RoutineStepDisplay key={index} step={step} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            <TransferConsultationDialog 
                open={isTransferDialogOpen}
                onOpenChange={setIsTransferDialogOpen}
                consultationId={consultationId}
                currentSpecialistId={assignedSpecialist?._id}
            />
        </div>
    )
}