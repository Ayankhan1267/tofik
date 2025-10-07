'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import RoleGuard from '@/components/admin/RoleGuard'
import { USER_ROLES } from '@/lib/rolePermissions'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useCreateTeamMember, useRoles } from '@/hooks/useTeam'

const roleOptions = [
    { value: 'site-admin', label: 'Site Admin', description: 'Daily ops: catalog, content, orders, promos (no infra)' },
    { value: 'catalog-manager', label: 'Catalog Manager', description: 'Manage products/collections/variants/attributes' },
    { value: 'content-manager', label: 'Content Manager', description: 'Pages, blogs, FAQs, media library' },
    { value: 'marketing-manager', label: 'Marketing Manager', description: 'Coupons, banners, popups' },
    { value: 'orders-support', label: 'Orders & Support', description: 'Order status, returns, partial refunds within limit' },
    { value: 'finance', label: 'Finance', description: 'Taxes, payouts, reconciliation, invoicing' },
    { value: 'inventory-ops', label: 'Inventory Ops', description: 'Product management, SKU, stocks management' },
    { value: 'external-auditor', label: 'External Auditor', description: 'Read-only to reports, analytics' }
]

export default function AddTeamMember() {
    const router = useRouter()
    const createTeamMember = useCreateTeamMember()
    const { data: rolesData, isLoading: rolesLoading } = useRoles()
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        role: '',
        department: ''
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

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'First name is required'
        }

        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Last name is required'
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required'
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email'
        }

        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = 'Phone number is required'
        } else if (!/^\+?[1-9]\d{1,14}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Please enter a valid phone number'
        }

        if (!formData.role) {
            newErrors.role = 'Role is required'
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
            await createTeamMember.mutateAsync(formData)
            router.push('/admin/team')
        } catch (error) {
            // Error handling is done in the hook
        }
    }

    const roleOptions = rolesData || []
    const selectedRole = roleOptions.find(role => role.value === formData.role)
    const isLoading = createTeamMember.isPending

    return (
        <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/admin/team" className="flex items-center gap-2">
                            <ArrowLeft className="w-4 h-4" />
                            Back to Team
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Add Team Member</h1>
                        <p className="text-gray-600 mt-2">Create a new admin team member account.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Main Form */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Team Member Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="firstName">First Name</Label>
                                            <Input
                                                id="firstName"
                                                type="text"
                                                placeholder="Enter first name"
                                                value={formData.firstName}
                                                onChange={(e) => handleInputChange('firstName', e.target.value)}
                                                className={errors.firstName ? 'border-red-500' : ''}
                                            />
                                            {errors.firstName && (
                                                <p className="text-sm text-red-500">{errors.firstName}</p>
                                            )}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="lastName">Last Name</Label>
                                            <Input
                                                id="lastName"
                                                type="text"
                                                placeholder="Enter last name"
                                                value={formData.lastName}
                                                onChange={(e) => handleInputChange('lastName', e.target.value)}
                                                className={errors.lastName ? 'border-red-500' : ''}
                                            />
                                            {errors.lastName && (
                                                <p className="text-sm text-red-500">{errors.lastName}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="Enter email address"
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
                                            placeholder="+91-9876543210"
                                            value={formData.phoneNumber}
                                            onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                                            className={errors.phoneNumber ? 'border-red-500' : ''}
                                        />
                                        {errors.phoneNumber && (
                                            <p className="text-sm text-red-500">{errors.phoneNumber}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="role">Role</Label>
                                        <Select value={formData.role} onValueChange={(value) => handleInputChange('role', value)}>
                                            <SelectTrigger className={errors.role ? 'border-red-500' : ''}>
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {rolesLoading ? (
                                                    <SelectItem value="all" disabled>Loading roles...</SelectItem>
                                                ) : (
                                                    roleOptions.map((role) => (
                                                        <SelectItem key={role.value} value={role.value}>
                                                            {role.label}
                                                        </SelectItem>
                                                    ))
                                                )}
                                            </SelectContent>
                                        </Select>
                                        {errors.role && (
                                            <p className="text-sm text-red-500">{errors.role}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="department">Department (Optional)</Label>
                                        <Input
                                            id="department"
                                            type="text"
                                            placeholder="e.g., Operations, Marketing, etc."
                                            value={formData.department}
                                            onChange={(e) => handleInputChange('department', e.target.value)}
                                        />
                                    </div>

                                    <div className="flex items-center justify-end gap-3 pt-6 border-t">
                                        <Button type="button" variant="outline" asChild>
                                            <Link href="/admin/team">Cancel</Link>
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
                                                    Create Team Member
                                                </div>
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Role Information Sidebar */}
                    <div className="lg:col-span-1">
                        <Card>
                            <CardHeader>
                                <CardTitle>Role Information</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {selectedRole ? (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="font-semibold text-gray-900">{selectedRole.label}</h3>
                                            <p className="text-sm text-gray-600 mt-1">{selectedRole.description}</p>
                                        </div>

                                        <div className="bg-blue-50 p-3 rounded-lg">
                                            <h4 className="text-sm font-medium text-blue-900 mb-2">Access Level</h4>
                                            <p className="text-xs text-blue-700">
                                                This role will have specific permissions based on their responsibilities.
                                                They will only be able to access sections relevant to their role.
                                            </p>
                                            {selectedRole?.permissions && (
                                                <div className="mt-2">
                                                    <p className="text-xs text-blue-600 mb-1">Permissions: {selectedRole.permissions.length}</p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {selectedRole.permissions.slice(0, 3).map(permission => (
                                                            <span key={permission} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded">
                                                                {permission.split(':')[0]}
                                                            </span>
                                                        ))}
                                                        {selectedRole.permissions.length > 3 && (
                                                            <span className="text-xs text-blue-600">+{selectedRole.permissions.length - 3} more</span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <span className="text-2xl">👥</span>
                                        </div>
                                        <p className="text-sm text-gray-500">Select a role to view permissions</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </RoleGuard>
    )
}