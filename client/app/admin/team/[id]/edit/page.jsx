'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import RoleGuard from '@/components/admin/RoleGuard'
import { USER_ROLES } from '@/lib/rolePermissions'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useTeamMember, useUpdateTeamMember, useRoles } from '@/hooks/useTeam'

export default function EditTeamMember() {
    const router = useRouter()
    const params = useParams()
    const memberId = params.id

    const { data: member, isLoading: memberLoading, error: memberError } = useTeamMember(memberId)
    const { data: rolesData, isLoading: rolesLoading } = useRoles()
    const updateTeamMember = useUpdateTeamMember()

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        role: '',
        isActive: true
    })
    const [errors, setErrors] = useState({})

    // Populate form when member data loads
    useEffect(() => {
        if (member) {
            setFormData({
                firstName: member.firstName || '',
                lastName: member.lastName || '',
                email: member.email || '',
                phoneNumber: member.phoneNumber || '',
                role: member.role || '',
                isActive: member.isActive !== undefined ? member.isActive : true
            })
        }
    }, [member])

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
            await updateTeamMember.mutateAsync({ 
                memberId, 
                memberData: formData 
            })
            router.push('/admin/team')
        } catch (error) {
            // Error handling is done in the hook
        }
    }

    const roleOptions = rolesData || []
    const selectedRole = roleOptions.find(role => role.value === formData.role)
    const isLoading = updateTeamMember.isPending

    // Loading state
    if (memberLoading) {
        return (
            <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
                <div className="min-h-[50vh] flex items-center justify-center">
                    <div className="flex items-center gap-3">
                        <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
                        <span className="text-gray-600">Loading team member...</span>
                    </div>
                </div>
            </RoleGuard>
        )
    }

    // Error state
    if (memberError || !member) {
        return (
            <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
                <div className="text-center py-8">
                    <p className="text-red-600 mb-4">
                        {memberError ? 'Failed to load team member' : 'Team member not found'}
                    </p>
                    <Button asChild>
                        <Link href="/admin/team">Back to Team</Link>
                    </Button>
                </div>
            </RoleGuard>
        )
    }

    // Prevent editing admin users
    const isAdminUser = member.role === 'admin'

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
                        <h1 className="text-3xl font-bold text-gray-900">
                            {isAdminUser ? 'View Admin User' : 'Edit Team Member'}
                        </h1>
                        <p className="text-gray-600 mt-2">
                            {isAdminUser 
                                ? 'Admin users cannot be modified for security reasons.'
                                : 'Update team member information and permissions.'
                            }
                        </p>
                    </div>
                </div>

                {isAdminUser && (
                    <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                        <div className="flex items-center gap-2">
                            <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">!</span>
                            </div>
                            <p className="text-yellow-800 font-medium">Protected Admin Account</p>
                        </div>
                        <p className="text-yellow-700 text-sm mt-1">
                            This is a super admin account. For security reasons, admin accounts can only be modified through system administration tools.
                        </p>
                    </div>
                )}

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
                                                disabled={isAdminUser}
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
                                                disabled={isAdminUser}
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
                                            disabled={isAdminUser}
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
                                            disabled={isAdminUser}
                                        />
                                        {errors.phoneNumber && (
                                            <p className="text-sm text-red-500">{errors.phoneNumber}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="role">Role</Label>
                                        <Select 
                                            value={formData.role} 
                                            onValueChange={(value) => handleInputChange('role', value)}
                                            disabled={isAdminUser}
                                        >
                                            <SelectTrigger className={errors.role ? 'border-red-500' : ''}>
                                                <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {isAdminUser && (
                                                    <SelectItem value="admin">Super Admin</SelectItem>
                                                )}
                                                {rolesLoading ? (
                                                    <SelectItem value="loading" disabled>Loading roles...</SelectItem>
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

                                    <div className="flex items-center justify-between p-3 border rounded-lg">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="isActive">Account Status</Label>
                                            <p className="text-sm text-gray-500">
                                                {formData.isActive ? 'Account is active and can access the system' : 'Account is deactivated and cannot access the system'}
                                            </p>
                                        </div>
                                        <Switch
                                            id="isActive"
                                            checked={formData.isActive}
                                            onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                                            disabled={isAdminUser}
                                        />
                                    </div>

                                    {!isAdminUser && (
                                        <div className="flex items-center justify-end gap-3 pt-6 border-t">
                                            <Button type="button" variant="outline" asChild>
                                                <Link href="/admin/team">Cancel</Link>
                                            </Button>
                                            <Button type="submit" disabled={isLoading}>
                                                {isLoading ? (
                                                    <div className="flex items-center gap-2">
                                                        <Loader2 className="h-4 w-4 animate-spin" />
                                                        Updating...
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <Save className="w-4 h-4" />
                                                        Update Team Member
                                                    </div>
                                                )}
                                            </Button>
                                        </div>
                                    )}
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
                                            <p className="text-xs text-blue-700 mb-2">
                                                This role will have specific permissions based on their responsibilities.
                                            </p>
                                            {selectedRole?.permissions && (
                                                <div>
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
                                ) : formData.role === 'admin' ? (
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="font-semibold text-gray-900">Super Admin</h3>
                                            <p className="text-sm text-gray-600 mt-1">Full system access and control</p>
                                        </div>
                                        
                                        <div className="bg-red-50 p-3 rounded-lg">
                                            <h4 className="text-sm font-medium text-red-900 mb-2">Unrestricted Access</h4>
                                            <p className="text-xs text-red-700">
                                                Super admins have complete access to all system functions and cannot be modified through this interface for security reasons.
                                            </p>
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