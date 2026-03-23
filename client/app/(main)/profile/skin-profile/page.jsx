'use client'

import { useSkinProfile } from '@/hooks/useSkinProfile'
import { useGetProfile } from '@/hooks/useAuth'

import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Download, Loader2 } from 'lucide-react'
import generateUserSkinProfilePDF from '@/components/profile/UserSkinProfilePDF'
import { useState } from 'react'

const formatLabel = (key) => {
    if (key === 'skinType') return 'Skin Type'
    if (key === 'skinConcerns') return 'Skin Concerns'
    if (key === 'currentSkincare') return 'Current Skincare'
    if (key === 'skinGoals') return 'Skin Goals'
    if (key === 'waterIntake') return 'Water Intake'
    if (key === 'stressLevel') return 'Stress Level'
    if (key === 'junkIntake') return 'Junk Food Intake'
    if (key === 'sugarIntake') return 'Sugar Intake'
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())
}

const SkinProfilePage = () => {
    const { data: skinProfile, isLoading, isError, error } = useSkinProfile()
    const { data: userProfile } = useGetProfile()
    const user = userProfile?.data

    const [isGeneratingSpecialistPDF, setIsGeneratingSpecialistPDF] = useState(false)
    const [isGeneratingAIPDF, setIsGeneratingAIPDF] = useState(false)

    const patientFullName = user?.firstName && user?.lastName 
        ? `${user.firstName} ${user.lastName}` 
        : user?.firstName || user?.lastName || 'N/A'

    const logoUrl = '/images/logo.png'

    const handleDownloadSpecialistPDF = async () => {
        setIsGeneratingSpecialistPDF(true)
        try {
            const mockData = {
                consultation: { user: user },
                skinProfile
            }
            await generateUserSkinProfilePDF(mockData, 'specialistOnly', logoUrl, `${patientFullName.replace(/\s/g, '_')}_SkinProfile_Specialist.pdf`)
        } catch (err) {
            console.error("Error generating specialist PDF:", err)
        } finally {
            setIsGeneratingSpecialistPDF(false)
        }
    }

    const handleDownloadAIPDF = async () => {
        setIsGeneratingAIPDF(true)
        try {
            const mockData = {
                consultation: { user: user },
                skinProfile
            }
            await generateUserSkinProfilePDF(mockData, 'aiOnly', logoUrl, `${patientFullName.replace(/\s/g, '_')}_SkinProfile_AI.pdf`)
        } catch (err) {
            console.error("Error generating AI PDF:", err)
        } finally {
            setIsGeneratingAIPDF(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-gray-600">Loading...</p>
            </div>
        )
    }

    if (isError) {
        return (
            <div className="flex justify-center items-center h-64">
                <p className="text-red-500">{error?.message || 'Failed to load skin profile.'}</p>
            </div>
        )
    }

    const getSkinDetails = (data) => {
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
                if (['_id', 'updatedAt', 'updatedBy', '__v', 'customFields', 'extractedAt', 'generatedAt'].includes(item.key)) {
                    return false;
                }
                // Ignore items where value is an empty array
                if (Array.isArray(item.value) && item.value.length === 0) {
                    return false;
                }
                return true;
            })
            .map(item => ({
                label: formatLabel(item.key),
                value: Array.isArray(item.value) ? item.value.join(', ') : item.value
            }));
    };

    const specialistDetails = getSkinDetails(skinProfile?.specialistUpdatedData);
    const aiDetails = getSkinDetails(skinProfile?.aiExtractedData);
    const aiRecommendations = skinProfile?.aiRecommendations || [];

    return (
        <div className="p-4 lg:p-6 space-y-8">
            {/* Specialist Profile */}
            <div className="border border-teal-100 bg-[#D4F2F4] rounded-lg overflow-hidden">
                <div className="p-4 lg:p-6 border-b border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-medium text-gray-900">Specialist Notes (Pending/Completed)</h2>
                        <p className="text-sm text-gray-600 mt-1">Updates and custom notes from your skin stylist after your consultation.</p>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center gap-2 shrink-0">
                        {specialistDetails.length > 0 && (
                            <Button 
                                variant="outline"
                                className="w-full sm:w-auto border-teal-600 text-teal-600 hover:bg-teal-50"
                                onClick={handleDownloadSpecialistPDF}
                                disabled={isGeneratingSpecialistPDF}
                            >
                                {isGeneratingSpecialistPDF ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                                Download Profile
                            </Button>
                        )}
                        <Link href="/profile/saved-routines" className="w-full sm:w-auto">
                            <Button className="bg-teal-600 hover:bg-teal-700 text-white shadow-sm w-full">
                                View Routine & Products
                            </Button>
                        </Link>
                    </div>
                </div>
                <div className="bg-white p-4 lg:p-6">
                    {specialistDetails.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                            {specialistDetails.map((detail, index) => (
                                <div key={index} className="flex flex-col py-2 border-b border-gray-100 last:border-0 md:last:border-b-0">
                                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">{detail.label}</span>
                                    <span className="text-sm font-semibold text-gray-900">{detail.value || 'Not specified'}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                            <p className="text-gray-500">
                                Your skin profile has not been updated by a specialist yet. 
                                <br/>Please complete your consultation.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* AI Generated Profile */}
            {aiDetails.length > 0 && (
                <div className="border border-indigo-100 bg-indigo-50/50 rounded-lg overflow-hidden">
                    <div className="p-4 lg:p-6 bg-indigo-100/50 border-b border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <span className="text-xl">✨</span>
                            <h2 className="text-lg font-semibold text-indigo-900">AI Generated Skin Profile</h2>
                        </div>
                        <Button 
                            variant="outline"
                            className="w-full sm:w-auto border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                            onClick={handleDownloadAIPDF}
                            disabled={isGeneratingAIPDF}
                        >
                            {isGeneratingAIPDF ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
                            Download Profile
                        </Button>
                    </div>
                    <div className="bg-white p-4 lg:p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {aiDetails.map((detail, index) => (
                            <div key={index} className="flex flex-col py-2 border-b border-gray-100 last:border-0 md:last:border-b-0">
                                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-1">{detail.label}</span>
                                <span className="text-sm font-semibold text-gray-900">{detail.value || 'Not specified'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* AI Recommendations */}
            {aiRecommendations.length > 0 && (
                <div className="border border-emerald-100 bg-emerald-50/50 rounded-lg overflow-hidden">
                     <div className="p-4 lg:p-6 bg-emerald-100/50 border-b border-emerald-100 flex items-center gap-2">
                        <span className="text-xl">🛍️</span>
                        <h2 className="text-lg font-semibold text-emerald-900">Recommended Products for You</h2>
                    </div>
                    <div className="bg-white p-4 lg:p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {aiRecommendations.map((rec, index) => {
                            const product = rec.product;
                            if (!product) return null;
                            const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0];
                            
                            return (
                                <div key={index} className="flex flex-col border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                    <div className="relative h-48 bg-gray-50 w-full shrink-0">
                                        {primaryImage ? (
                                            <Image 
                                                src={primaryImage.url} 
                                                alt={primaryImage.alt || product.name} 
                                                fill 
                                                className="object-contain p-4"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">No Image</div>
                                        )}
                                    </div>
                                    <div className="p-4 flex flex-col grow">
                                        <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                                        <p className="font-bold text-teal-600 mb-3">₹{product.currentPrice}</p>
                                        <div className="bg-emerald-50/50 p-3 rounded-md text-sm text-gray-700 italic border border-emerald-100 mb-4 grow">
                                            "{rec.reason}"
                                        </div>
                                        <Link href={`/products/${product.slug}/${product._id}`} className="mt-auto">
                                            <Button className="w-full bg-teal-600 hover:bg-teal-700 text-white">
                                                View Product
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default SkinProfilePage
