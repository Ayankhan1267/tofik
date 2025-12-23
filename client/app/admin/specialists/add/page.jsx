'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import RoleGuard from '@/components/admin/RoleGuard'
import { USER_ROLES } from '@/lib/rolePermissions'
import { ArrowLeft, Save, Upload, X } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useCreateSpecialist } from '@/hooks/useSpecialists'
import { useUploadFile } from '@/hooks/useUpload'

export default function AddSpecialist() {
    const router = useRouter()
    const createSpecialist = useCreateSpecialist()
    const uploadFile = useUploadFile()

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phoneNumber: '',
        commissionPercentage: ''
    })
    const [errors, setErrors] = useState({})
    const [imageFile, setImageFile] = useState(null)
    const [imagePreview, setImagePreview] = useState(null)

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }))
        }
    }

    const handleImageUpload = e => {
        const file = e.target.files[0]
        if (file) {
            // Validate file type and size
            const maxSize = 5 * 1024 * 1024 // 5MB
            const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

            if (!allowedTypes.includes(file.type)) {
                toast.error('Invalid file type. Please upload a JPG, PNG, or WEBP image.')
                return
            }
            if (file.size > maxSize) {
                toast.error('File size exceeds 5MB. Please upload a smaller image.')
                return
            }

            setImageFile(file)
            setImagePreview(URL.createObjectURL(file))
            if (errors.profilePhoto) {
                setErrors(prev => ({ ...prev, profilePhoto: '' }))
            }
        }
    }

    const removeImage = () => {
        setImageFile(null)
        setImagePreview(null)
        // In case the input is not cleared automatically
        const input = document.getElementById('profilePhoto-upload')
        if (input) {
            input.value = ''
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

        if (!imageFile) {
            newErrors.profilePhoto = 'Profile photo is required'
        }

        if (!formData.commissionPercentage) {
            newErrors.commissionPercentage = 'Commission percentage is required'
        } else if (isNaN(formData.commissionPercentage) || formData.commissionPercentage < 0 || formData.commissionPercentage > 100) {
            newErrors.commissionPercentage = 'Commission must be between 0 and 100'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async e => {
        e.preventDefault()

        if (!validateForm()) {
            return
        }

        let profilePhotoUrl = ''

        try {
            if (imageFile) {
                toast.info('Uploading profile photo...')
                const uploadResult = await uploadFile.mutateAsync({
                    file: imageFile,
                    category: 'specialists'
                })
                profilePhotoUrl = uploadResult
                toast.success('Photo uploaded successfully!')
            }

            const submitData = {
                ...formData,
                commissionPercentage: parseFloat(formData.commissionPercentage),
                profilePhoto: profilePhotoUrl
            }

            await createSpecialist.mutateAsync(submitData)
            router.push('/admin/specialists')
        } catch (error) {
            // Error handling for createSpecialist is in the hook
            // Error for upload is also handled in its hook
            // We can add a general fallback toast here if needed
            toast.error('An unexpected error occurred. Please try again.')
        }
    }

    const isLoading = createSpecialist.isPending || uploadFile.isPending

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
                                            onChange={e => handleInputChange('name', e.target.value)}
                                            className={errors.name ? 'border-red-500' : ''}
                                        />
                                        {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="specialist@example.com"
                                            value={formData.email}
                                            onChange={e => handleInputChange('email', e.target.value)}
                                            className={errors.email ? 'border-red-500' : ''}
                                        />
                                        {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phoneNumber">Phone Number</Label>
                                        <Input
                                            id="phoneNumber"
                                            type="tel"
                                            placeholder="+919876543210"
                                            value={formData.phoneNumber}
                                            onChange={e => handleInputChange('phoneNumber', e.target.value)}
                                            className={errors.phoneNumber ? 'border-red-500' : ''}
                                        />
                                        {errors.phoneNumber && <p className="text-sm text-red-500">{errors.phoneNumber}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="profilePhoto-upload">Profile Photo</Label>
                                        <div
                                            className={`border-2 border-dashed rounded-lg p-6 text-center ${
                                                errors.profilePhoto ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                            }`}
                                        >
                                            <input
                                                type="file"
                                                accept="image/jpeg, image/png, image/webp"
                                                onChange={handleImageUpload}
                                                className="hidden"
                                                id="profilePhoto-upload"
                                                disabled={isLoading}
                                            />
                                            {!imagePreview ? (
                                                <label
                                                    htmlFor="profilePhoto-upload"
                                                    className={`cursor-pointer ${isLoading ? 'cursor-not-allowed' : ''}`}
                                                >
                                                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                    <p className="text-gray-600 mb-2">Click to upload an image</p>
                                                    <p className="text-sm text-gray-500">PNG, JPG, WEBP up to 5MB</p>
                                                </label>
                                            ) : (
                                                <div className="relative w-40 h-40 mx-auto border rounded-lg overflow-hidden">
                                                    <Image src={imagePreview} alt="Profile preview" layout="fill" objectFit="cover" />
                                                    <Button
                                                        type="button"
                                                        variant="destructive"
                                                        size="sm"
                                                        className="absolute top-1 right-1 w-6 h-6 p-0"
                                                        onClick={removeImage}
                                                        disabled={isLoading}
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                        {errors.profilePhoto && <p className="text-sm text-red-500 mt-1">{errors.profilePhoto}</p>}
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
                                            onChange={e => handleInputChange('commissionPercentage', e.target.value)}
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
                                            When you create a specialist, a user account will be automatically created with the role
                                            "skin-specialist". The specialist will receive login credentials via email.
                                        </p>
                                    </div>

                                    <div className="bg-purple-50 p-4 rounded-lg">
                                        <h4 className="text-sm font-medium text-purple-900 mb-2">Commission Structure</h4>
                                        <p className="text-xs text-purple-700">
                                            The commission percentage determines how much the specialist earns from each consultation. This can be
                                            adjusted later from the edit page.
                                        </p>
                                    </div>

                                    <div className="bg-teal-50 p-4 rounded-lg">
                                        <h4 className="text-sm font-medium text-teal-900 mb-2">Specialist Access</h4>
                                        <p className="text-xs text-teal-700">
                                            Specialists can view consultation requests, accept/reject consultations, conduct video sessions, and
                                            manage patient skin profiles.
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
