'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import RoleGuard from '@/components/admin/RoleGuard'
import { USER_ROLES } from '@/lib/rolePermissions'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useSpecialist, useUpdateSpecialist } from '@/hooks/useSpecialists'

export default function EditSpecialist() {
    const router = useRouter()
    const params = useParams()
    const specialistId = params.id

    const { data: specialist, isLoading: loadingSpecialist } = useSpecialist(specialistId)
    const updateSpecialist = useUpdateSpecialist()

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        profilePhoto: '',
        commissionPercentage: '',
        isActive: true
    })
    const [errors, setErrors] = useState({})

    useEffect(() => {
        if (specialist) {
            setFormData({
                name: specialist.name || '',
                email: specialist.email || '',
                phoneNumber: specialist.phoneNumber || '',
                profilePhoto: specialist.profilePhoto || '',
                commissionPercentage: specialist.commissionPercentage?.toString() || '',
                isActive: specialist.isActive ?? true
            })
        }
    }, [specialist])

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

            await updateSpecialist.mutateAsync({
                specialistId,
                specialistData: submitData
            })
            router.push('/admin/specialists')
        } catch (error) {
            // Error handling is done in the hook
        }
    }

    const isLoading = updateSpecialist.isPending

    if (loadingSpecialist) {
        return (
            <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
                <div className="min-h-[50vh] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
                </div>
            </RoleGuard>
        )
    }

    if (!specialist) {
        return (
            <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
                <div className="text-center py-8">
                    <p className="text-red-600">Specialist not found</p>
                    <Button asChild className="mt-4">
                        <Link href="/admin/specialists">Back to Specialists</Link>
                    </Button>
                </div>
            </RoleGuard>
        )
    }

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
                        <h1 className="text-3xl font-bold text-gray-900">Edit Specialist</h1>
                        <p className="text-gray-600 mt-2">Update specialist information and settings.</p>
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
                                        <Label htmlFor="profilePhoto">Profile Photo URL (Optional)</Label>
                                        <Input
                                            id="profilePhoto"
                                            type="url"
                                            placeholder="https://example.com/photo.jpg"
                                            value={formData.profilePhoto}
                                            onChange={(e) => handleInputChange('profilePhoto', e.target.value)}
                                        />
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

                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="isActive">Active Status</Label>
                                            <p className="text-xs text-gray-500">
                                                {formData.isActive
                                                    ? 'Specialist can accept consultations'
                                                    : 'Specialist cannot accept consultations'}
                                            </p>
                                        </div>
                                        <Switch
                                            id="isActive"
                                            checked={formData.isActive}
                                            onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-end gap-3 pt-6 border-t">
                                        <Button type="button" variant="outline" asChild>
                                            <Link href="/admin/specialists">Cancel</Link>
                                        </Button>
                                        <Button type="submit" disabled={isLoading}>
                                            {isLoading ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                    Updating...
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    <Save className="w-4 h-4" />
                                                    Update Specialist
                                                </div>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Statistics Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Statistics</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="border-b pb-3">
                                        <p className="text-sm text-gray-600">Total Patients</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {specialist.totalPatients || 0}
                                        </p>
                                    </div>
                                    <div className="border-b pb-3">
                                        <p className="text-sm text-gray-600">Completed Sessions</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {specialist.completedSessions || 0}
                                        </p>
                                    </div>
                                    <div className="border-b pb-3">
                                        <p className="text-sm text-gray-600">Total Earnings</p>
                                        <p className="text-2xl font-bold text-teal-600">
                                            ₹{(specialist.totalEarnings || 0).toLocaleString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Withdrawn Amount</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            ₹{(specialist.withdrawnAmount || 0).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Account Information</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 text-sm">
                                    <div>
                                        <p className="text-gray-600">Created At</p>
                                        <p className="font-medium">
                                            {new Date(specialist.createdAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600">Last Updated</p>
                                        <p className="font-medium">
                                            {new Date(specialist.updatedAt).toLocaleDateString()}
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
