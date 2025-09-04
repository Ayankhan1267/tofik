'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import RoleGuard from '@/components/admin/RoleGuard'
import { USER_ROLES, PERMISSIONS } from '@/lib/rolePermissions'
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Edit,
    Trash2,
    UserCheck,
    UserX,
    Mail,
    Phone
} from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'
import { toast } from 'sonner'
import { useTeamMembers, useDeleteTeamMember, useToggleTeamMemberStatus } from '@/hooks/useTeam'

const mockTeamMembers = [
    {
        id: '1',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@rabtnaturals.com',
        phoneNumber: '+91-9876543210',
        role: 'site-admin',
        isActive: true,
        createdAt: '2024-01-15T10:30:00Z'
    },
    {
        id: '2',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@rabtnaturals.com',
        phoneNumber: '+91-9876543211',
        role: 'catalog-manager',
        isActive: true,
        createdAt: '2024-01-20T14:20:00Z'
    },
    {
        id: '3',
        firstName: 'Mike',
        lastName: 'Johnson',
        email: 'mike.johnson@rabtnaturals.com',
        phoneNumber: '+91-9876543212',
        role: 'orders-support',
        isActive: false,
        createdAt: '2024-02-01T09:15:00Z'
    }
]

const roleLabels = {
    'admin': 'Super Admin',
    'site-admin': 'Site Admin',
    'catalog-manager': 'Catalog Manager',
    'content-manager': 'Content Manager',
    'marketing-manager': 'Marketing Manager',
    'orders-support': 'Orders & Support',
    'finance': 'Finance',
    'inventory-ops': 'Inventory Ops',
    'external-auditor': 'External Auditor'
}

const roleColors = {
    'admin': 'bg-red-100 text-red-800',
    'site-admin': 'bg-purple-100 text-purple-800',
    'catalog-manager': 'bg-blue-100 text-blue-800',
    'content-manager': 'bg-green-100 text-green-800',
    'marketing-manager': 'bg-pink-100 text-pink-800',
    'orders-support': 'bg-orange-100 text-orange-800',
    'finance': 'bg-yellow-100 text-yellow-800',
    'inventory-ops': 'bg-indigo-100 text-indigo-800',
    'external-auditor': 'bg-gray-100 text-gray-800'
}

export default function TeamManagement() {
    const [searchTerm, setSearchTerm] = useState('')
    const [roleFilter, setRoleFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [limit] = useState(10)

    const queryParams = useMemo(() => ({
        page,
        limit,
        search: searchTerm || undefined,
        role: roleFilter !== 'all' ? roleFilter : undefined,
        sortBy: 'createdAt',
        sortOrder: 'desc'
    }), [page, limit, searchTerm, roleFilter])

    const { data, isLoading, error } = useTeamMembers(queryParams)
    const deleteTeamMember = useDeleteTeamMember()
    const toggleStatus = useToggleTeamMemberStatus()

    const teamMembers = data?.teamMembers || []
    const pagination = data?.pagination || {}

    const filteredMembers = useMemo(() => {
        if (statusFilter === 'all') return teamMembers

        return teamMembers.filter(member => {
            if (statusFilter === 'active') return member.isActive
            if (statusFilter === 'inactive') return !member.isActive
            return true
        })
    }, [teamMembers, statusFilter])

    const handleStatusToggle = (memberId, currentStatus) => {
        toggleStatus.mutate({ memberId, isActive: currentStatus })
    }

    const handleDeleteMember = (memberId, memberName) => {
        if (window.confirm(`Are you sure you want to remove ${memberName} from the team?`)) {
            deleteTeamMember.mutate(memberId)
        }
    }

    if (isLoading) {
        return (
            <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
                <div className="min-h-[50vh] flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600" />
                </div>
            </RoleGuard>
        )
    }

    if (error) {
        return (
            <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
                <div className="text-center py-8">
                    <p className="text-red-600">Failed to load team members</p>
                    <Button onClick={() => window.location.reload()} className="mt-4">
                        Retry
                    </Button>
                </div>
            </RoleGuard>
        )
    }

    return (
        <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
                        <p className="text-gray-600 mt-2">Manage your admin team members and their roles.</p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/team/add" className="flex items-center gap-2">
                            <Plus className="w-4 h-4" />
                            Add Team Member
                        </Link>
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Total Team Members</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">{teamMembers.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Super Admins</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {teamMembers.filter(m => m.role === 'admin').length}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Active Members</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {teamMembers.filter(m => m.isActive).length}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Inactive Members</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-red-600">
                                {teamMembers.filter(m => !m.isActive).length}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Different Roles</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {new Set(teamMembers.map(m => m.role)).size}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                <Input
                                    placeholder="Search by name, email, or phone..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                            <Select value={roleFilter} onValueChange={setRoleFilter}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="Filter by role" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Roles</SelectItem>
                                    {Object.entries(roleLabels).map(([value, label]) => (
                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-full sm:w-48">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {/* Team Members Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Team Members</CardTitle>
                        <CardDescription>
                            {filteredMembers.length} of {teamMembers.length} team members
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Member</TableHead>
                                        <TableHead>Contact</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Joined</TableHead>
                                        <TableHead className="w-12"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredMembers.map((member, index) => (
                                        <TableRow key={member.id || member._id || `member-${index}`}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="w-8 h-8">
                                                        <AvatarFallback className={
                                                            member.role === 'admin'
                                                                ? "bg-red-100 text-red-700"
                                                                : "bg-teal-100 text-teal-700"
                                                        }>
                                                            {member.firstName.charAt(0)}{member.lastName.charAt(0)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <p className="font-medium text-gray-900">
                                                                {member.firstName} {member.lastName}
                                                            </p>
                                                            {member.role === 'admin' && (
                                                                <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-medium">
                                                                    ADMIN
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-gray-500">{member.email}</p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Mail className="w-3 h-3" />
                                                        {member.email}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Phone className="w-3 h-3" />
                                                        {member.phoneNumber}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Badge className={roleColors[member.role]} variant="secondary">
                                                        {roleLabels[member.role]}
                                                    </Badge>
                                                    {member.role === 'admin' && (
                                                        <Badge variant="outline" className="text-xs bg-yellow-50 text-yellow-700 border-yellow-200">
                                                            Protected
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={member.isActive ? "default" : "secondary"}
                                                    className={member.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}
                                                >
                                                    {member.isActive ? 'Active' : 'Inactive'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <span className="text-sm text-gray-600">
                                                    {new Date(member.createdAt).toLocaleDateString()}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        {member.role !== 'admin' ? (
                                                            <>
                                                                <DropdownMenuItem asChild>
                                                                    <Link href={`/admin/team/${member.id || member._id}/edit`} className="flex items-center gap-2">
                                                                        <Edit className="h-4 w-4" />
                                                                        Edit
                                                                    </Link>
                                                                </DropdownMenuItem>

                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem
                                                                    onClick={() => handleDeleteMember(member.id, `${member.firstName} ${member.lastName}`)}
                                                                    className="flex items-center gap-2 text-red-600"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                    Remove
                                                                </DropdownMenuItem>
                                                            </>
                                                        ) : (
                                                            <DropdownMenuItem disabled className="flex items-center gap-2 text-gray-400">
                                                                <UserCheck className="h-4 w-4" />
                                                                Super Admin (Protected)
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </RoleGuard>
    )
}