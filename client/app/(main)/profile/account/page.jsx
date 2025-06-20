'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Camera, Edit } from 'lucide-react'

const AccountDetailsPage = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: ''
    })

    const [isEditing, setIsEditing] = useState(false)

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSave = () => {
        // Handle save logic here
        console.log('Saving account details:', formData)
        setIsEditing(false)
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
                                    src="/images/avatar.png"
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
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                placeholder="Phone"
                                disabled={!isEditing}
                                className="w-full"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-center pt-6">
                            {!isEditing ? (
                                <Button
                                    onClick={() => setIsEditing(true)}
                                    className="bg-primary hover:bg-primary/90 text-white px-8">
                                    Edit Profile
                                </Button>
                            ) : (
                                <div className="flex space-x-4">
                                    <Button
                                        variant="outline"
                                        onClick={() => setIsEditing(false)}
                                        className="px-8">
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleSave}
                                        className="bg-primary hover:bg-primary/90 text-white px-8">
                                        Save Changes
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
