'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Camera, Edit, Loader2 } from 'lucide-react'
import useUserStore from '../../../../store/userStore'
import { useGetProfile, useUpdateProfile } from '../../../../hooks/useAuth'
import { toast } from 'sonner'

const AccountDetailsPage = () => {
    const { user } = useUserStore()
    const { data: profileData, isLoading: profileLoading, refetch } = useGetProfile()
    const updateProfileMutation = useUpdateProfile()

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: ''
    })

    const [isEditing, setIsEditing] = useState(false)

    // Initialize form data when user data is available
    useEffect(() => {
        const userData = profileData?.data || user
        if (userData) {
            setFormData({
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                email: userData.email || '',
                phoneNumber: userData.phoneNumber || ''
            })
        }
    }, [profileData, user])

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSave = async () => {
        // Validate required fields
        if (!formData.firstName.trim()) {
            toast.error('First name is required')
            return
        }
        if (!formData.lastName.trim()) {
            toast.error('Last name is required')
            return
        }
        if (!formData.email.trim()) {
            toast.error('Email is required')
            return
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(formData.email)) {
            toast.error('Please enter a valid email address')
            return
        }

        const updateData = {
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim()
        }

        updateProfileMutation.mutate(updateData, {
            onSuccess: () => {
                setIsEditing(false)
                refetch() // Refresh user data
            }
        })
    }

    const handleCancel = () => {
        // Reset form data to original values
        const userData = profileData?.data || user
        if (userData) {
            setFormData({
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                email: userData.email || '',
                phoneNumber: userData.phoneNumber || ''
            })
        }
        setIsEditing(false)
    }

    if (profileLoading) {
        return (
            <div>
                {/* Header */}
                <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                    <h1 className="text-xl font-semibold text-gray-900">Account Details</h1>
                </div>
                {/* Loading State */}
                <div className="p-6 flex items-center justify-center min-h-[400px]">
                    <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                        <p className="text-gray-600">Loading profile...</p>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div>
            {/* Header */}
            <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900">Account Details</h1>
            </div>

            {/* Account Form */}
            <div className="p-6">
                <div className="">
                    {/* Profile Picture */}
                    <div className="flex justify-center mb-8">
                        <div className="relative">
                            <div className="relative w-24 h-24 rounded-full overflow-hidden bg-gray-100">
                                <Image
                                    src={user?.image || '/images/avatar.png'}
                                    alt="Profile"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                            <button className="absolute bottom-0 right-0 bg-primary text-white rounded-full p-2 hover:bg-primary/90 transition-colors">
                                <Camera className="h-4 w-4" />
                            </button>
                            <button className="absolute top-0 right-0 bg-white text-gray-600 rounded-full p-1.5 border border-gray-200 hover:bg-gray-50 transition-colors">
                                <Edit className="h-3 w-3" />
                            </button>
                        </div>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">First Name*</label>
                                <Input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    placeholder="First Name"
                                    disabled={!isEditing}
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name*</label>
                                <Input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                    placeholder="Last Name"
                                    disabled={!isEditing}
                                    className="w-full"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email*</label>
                            <Input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="Email"
                                disabled={!isEditing}
                                className="w-full"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Phone*</label>
                            <Input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleInputChange}
                                placeholder="Phone"
                                disabled={true} // Phone number cannot be edited
                                className="w-full bg-gray-50"
                            />
                            <p className="text-xs text-gray-500 mt-1">Phone number cannot be changed</p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-center pt-6">
                            {!isEditing ? (
                                <Button
                                    onClick={() => setIsEditing(true)}
                                    className="bg-primary hover:bg-primary/90 text-white px-8"
                                    disabled={profileLoading}>
                                    Edit Profile
                                </Button>
                            ) : (
                                <div className="flex space-x-4">
                                    <Button
                                        variant="outline"
                                        onClick={handleCancel}
                                        className="px-8"
                                        disabled={updateProfileMutation.isPending}>
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleSave}
                                        className="bg-primary hover:bg-primary/90 text-white px-8"
                                        disabled={updateProfileMutation.isPending}>
                                        {updateProfileMutation.isPending ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                Saving...
                                            </>
                                        ) : (
                                            'Save Changes'
                                        )}
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AccountDetailsPage
