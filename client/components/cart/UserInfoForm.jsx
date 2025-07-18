'use client'

import { useState, useEffect } from 'react'
import { SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, User, Mail, Loader2 } from 'lucide-react'
import { useGetProfile, useUpdateProfile } from '@/hooks/useAuth'
import useUserStore from '@/store/userStore'

const UserInfoForm = ({ onBack, onContinue, isLoading = false }) => {
    const { user, updateUser } = useUserStore()
    const { data: profileData, isLoading: profileLoading, refetch } = useGetProfile()
    const updateProfileMutation = useUpdateProfile()

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: ''
    })
    const [errors, setErrors] = useState({})

    // Initialize form data when user data is available
    useEffect(() => {
        const userData = profileData?.data || user
        if (userData) {
            setFormData({
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                email: userData.email || ''
            })
        }
    }, [profileData, user])

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }))

        // Clear error when user starts typing
        if (errors[field]) {
            setErrors((prev) => ({
                ...prev,
                [field]: ''
            }))
        }
    }

    const validateForm = () => {
        const newErrors = {}

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required'
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required'
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            newErrors.email = 'Please enter a valid email address'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async () => {
        if (!validateForm()) {
            return
        }

        const updateData = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim()
        }

        updateProfileMutation.mutate(updateData, {
            onSuccess: async (response) => {
                console.log('✅ Profile update successful, updating user store with:', updateData)

                // Immediately update the user store with the new data
                updateUser(updateData)

                console.log('✅ User store updated, current user:', user)

                // Also refresh the profile data from the server
                try {
                    await refetch()
                    console.log('✅ Profile data refetched successfully')
                } catch (error) {
                    console.error('Failed to refetch profile:', error)
                    // Don't block on refetch error since we've already updated the store
                }

                // Proceed to next step
                console.log('✅ Proceeding to address selection')
                onContinue()
            },
            onError: (error) => {
                console.error('❌ Failed to update profile:', error)
            }
        })
    }

    const handleContinue = () => {
        // Always validate and submit to ensure user store is updated
        if (validateForm()) {
            handleSubmit()
        }
    }

    if (profileLoading) {
        return (
            <>
                <SheetHeader className="px-6 py-4 border-b">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <SheetTitle className="text-left text-xl font-semibold text-gray-900">Loading...</SheetTitle>
                    </div>
                </SheetHeader>
                <div className="flex-1 flex items-center justify-center p-6">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </>
        )
    }

    return (
        <>
            <SheetHeader className="px-6 py-4 border-b">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <SheetTitle className="text-left text-xl font-semibold text-gray-900">Your Information</SheetTitle>
                </div>
            </SheetHeader>

            <div className="flex-1 overflow-auto p-6">
                <div className="space-y-6">
                    {/* Header with description */}
                    <div className="text-center space-y-2">
                        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                            <User className="h-8 w-8 text-primary" />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-900">Complete Your Profile</h2>
                        <p className="text-gray-600 text-sm">We need some basic information to process your order</p>
                    </div>

                    {/* Form */}
                    <div className="bg-gray-50 rounded-lg p-6">
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name*</label>
                                    <Input
                                        placeholder="Enter your first name"
                                        value={formData.firstName}
                                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                                        className={`w-full ${errors.firstName ? 'border-red-500' : ''}`}
                                    />
                                    {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name*</label>
                                    <Input
                                        placeholder="Enter your last name"
                                        value={formData.lastName}
                                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                                        className={`w-full ${errors.lastName ? 'border-red-500' : ''}`}
                                    />
                                    {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address*</label>
                                <div className="relative">
                                    <Input
                                        type="email"
                                        placeholder="Enter your email address"
                                        value={formData.email}
                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                        className={`w-full pl-10 ${errors.email ? 'border-red-500' : ''}`}
                                    />
                                    <Mail className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
                                </div>
                                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                                <p className="text-gray-500 text-xs mt-1">We'll use this to send order updates and receipts</p>
                            </div>
                        </div>
                    </div>

                    {/* Info card */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <p className="text-blue-800 text-sm">
                            <strong>Why do we need this?</strong> This information helps us process your order and keep you updated about your
                            delivery status.
                        </p>
                    </div>
                </div>
            </div>

            <div className="border-t bg-white p-6">
                <Button
                    onClick={handleContinue}
                    disabled={
                        updateProfileMutation.isPending ||
                        isLoading ||
                        profileLoading ||
                        !formData.firstName.trim() ||
                        !formData.lastName.trim() ||
                        !formData.email.trim()
                    }
                    className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-lg font-medium text-md">
                    {updateProfileMutation.isPending ? (
                        <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Saving Information...
                        </>
                    ) : (
                        'CONTINUE TO ADDRESS'
                    )}
                </Button>
            </div>
        </>
    )
}

export default UserInfoForm
