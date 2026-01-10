'use client'

import { useSkinProfile } from '@/hooks/useSkinProfile'

const formatLabel = (key) => {
    return key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase())
}

const SkinProfilePage = () => {
    const { data: skinProfile, isLoading, isError, error } = useSkinProfile()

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
                if (['_id', 'updatedAt', 'updatedBy', '__v', 'customFields'].includes(item.key)) {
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

    const skinDetails = getSkinDetails(skinProfile?.specialistUpdatedData);

    return (
        <div className="p-4 lg:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                {/* Skin Details */}
                <div className="lg:col-span-3">
                    <div className="border border-teal-100 bg-[#D4F2F4] rounded-lg">
                        <h2 className="text-lg font-medium text-gray-900 p-4 lg:p-6">Your Skin Profile</h2>
                        <div className="space-y-3 bg-white py-4 lg:py-6 rounded-b-lg">
                            {skinDetails.length > 0 ? (
                                skinDetails.map((detail, index) => (
                                    <div
                                        key={index}
                                        className="flex justify-between items-center py-1.5 border-b border-teal-100 last:border-b-0 px-4">
                                        <span className="text-sm text-gray-700 font-medium">{detail.label} :</span>
                                        <span className="text-sm font-semibold text-gray-900 text-right">
                                            {detail.value || 'Not specified'}
                                        </span>
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-gray-500 py-8">
                                    Your skin profile has not been updated by a specialist yet.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SkinProfilePage
