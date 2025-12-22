'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import RoleGuard from '@/components/admin/RoleGuard'
import { USER_ROLES } from '@/lib/rolePermissions'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useCreateSpecialist } from '@/hooks/useSpecialists'

export default function AddSpecialist() {
    const router = useRouter()
    const createSpecialist = useCreateSpecialist()
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        profilePhoto: '',
        commissionPercentage: ''
    })
    const [errors, setErrors] = useState({})

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }))
        }
    }

    const validateForm = () => {
        const newErrors = {}

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required'
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required'
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email'
        }

        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = 'Phone number is required'
        } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Please enter a valid phone number (e.g., +919876543210)'
        }

        if (!formData.profilePhoto.trim()) {
            newErrors.profilePhoto = 'Profile photo URL is required'
        } else if (!/^https?:\/\/.+\..+/.test(formData.profilePhoto)) {
            newErrors.profilePhoto = 'Please enter a valid URL (e.g., https://example.com/photo.jpg)'
        }

        if (!formData.commissionPercentage) {
            newErrors.commissionPercentage = 'Commission percentage is required'
        } else if (isNaN(formData.commissionPercentage) || formData.commissionPercentage < 0 || formData.commissionPercentage > 100) {
            newErrors.commissionPercentage = 'Commission must be between 0 and 100'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (!validateForm()) {
            return
        }

        try {
            const submitData = {
                ...formData,
                commissionPercentage: parseFloat(formData.commissionPercentage)
            }

            await createSpecialist.mutateAsync(submitData)
            router.push('/admin/specialists')
        } catch (error) {
            // Error handling is done in the hook
        }
    }

    const isLoading = createSpecialist.isPending

    return (
        <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/admin/specialists" className="flex items-center gap-2">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Specialists
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Add Specialist</h1>
                        <p className="text-gray-600 mt-2">Create a new skin specialist account.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Specialist Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input
                                            id="name"
                                            type="text"
                                            placeholder="Dr. John Doe"
                                            value={formData.name}
                                            onChange={(e) => handleInputChange('name', e.target.value)}
                                            className={errors.name ? 'border-red-500' : ''}
                                        />
                                        {errors.name && (
                                            <p className="text-sm text-red-500">{errors.name}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="specialist@example.com"
                                            value={formData.email}
                                            onChange={(e) => handleInputChange('email', e.target.value)}
                                            className={errors.email ? 'border-red-500' : ''}
                                        />
                                        {errors.email && (
                                            <p className="text-sm text-red-500">{errors.email}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phoneNumber">Phone Number</Label>
                                        <Input
                                            id="phoneNumber"
                                            type="tel"
                                            placeholder="+919876543210"
                                            value={formData.phoneNumber}
                                            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                                            className={errors.phoneNumber ? 'border-red-500' : ''}
                                        />
                                        {errors.phoneNumber && (
                                            <p className="text-sm text-red-500">{errors.phoneNumber}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="profilePhoto">Profile Photo URL</Label>
                                        <Input
                                            id="profilePhoto"
                                            type="url"
                                            placeholder="https://example.com/photo.jpg"
                                            value={formData.profilePhoto}
                                            onChange={(e) => handleInputChange('profilePhoto', e.target.value)}
                                        />
                                         {errors.profilePhoto && (
                                            <p className="text-sm text-red-500">{errors.profilePhoto}</p>
                                        )}
                                        <p className="text-xs text-gray-500">
                                            Provide a URL to the specialist's profile photo
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="commissionPercentage">Commission Percentage</Label>
                                        <Input
                                            id="commissionPercentage"
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            placeholder="20"
                                            value={formData.commissionPercentage}
                                            onChange={(e) => handleInputChange('commissionPercentage', e.target.value)}
                                            className={errors.commissionPercentage ? 'border-red-500' : ''}
                                        />
                                        {errors.commissionPercentage && (
                                            <p className="text-sm text-red-500">{errors.commissionPercentage}</p>
                                        )}
                                        <p className="text-xs text-gray-500">
                                            Percentage of consultation fee the specialist will earn
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-end gap-3 pt-6 border-t">
                                        <Button type="button" variant="outline" asChild>
                                            <Link href="/admin/specialists">Cancel</Link>
                                        </Button>
                                        <Button type="submit" disabled={isLoading}>
                                            {isLoading ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                    Creating...
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <Save className="w-4 h-4" />
                                                    Create Specialist
                                                </div>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Information Sidebar */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle>Specialist Information</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="bg-blue-50 p-4 rounded-lg">
                                        <h4 className="text-sm font-medium text-blue-900 mb-2">Account Creation</h4>
                                        <p className="text-xs text-blue-700">
                                            When you create a specialist, a user account will be automatically created with the role "skin-specialist".
                                            The specialist will receive login credentials via email.
                                        </p>
                                    </div>

                                    <div className="bg-purple-50 p-4 rounded-lg">
                                        <h4 className="text-sm font-medium text-purple-900 mb-2">Commission Structure</h4>
                                        <p className="text-xs text-purple-700">
                                            The commission percentage determines how much the specialist earns from each consultation.
                                            This can be adjusted later from the edit page.
                                        </p>
                                    </div>

                                    <div className="bg-teal-50 p-4 rounded-lg">
                                        <h4 className="text-sm font-medium text-teal-900 mb-2">Specialist Access</h4>
                                        <p className="text-xs text-teal-700">
                                            Specialists can view consultation requests, accept/reject consultations,
                                            conduct video sessions, and manage patient skin profiles.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </RoleGuard>
    )
}
