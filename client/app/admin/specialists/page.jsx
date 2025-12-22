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
    Phone,
    IndianRupee,
    Users,
    CheckCircle2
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
import { useSpecialists, useDeleteSpecialist, useToggleSpecialistStatus } from '@/hooks/useSpecialists'

export default function SpecialistManagement() {
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [page, setPage] = useState(1)
    const [limit] = useState(10)

    const queryParams = useMemo(() => ({
        page,
        limit,
        search: searchTerm || undefined,
        isActive: statusFilter !== 'all' ? statusFilter === 'active' : undefined
    }), [page, limit, searchTerm, statusFilter])

    const { data, isLoading, error } = useSpecialists(queryParams)
    const deleteSpecialist = useDeleteSpecialist()
    const toggleStatus = useToggleSpecialistStatus()

    const specialists = data?.specialists || []
    const pagination = data?.pagination || {}

    const handleStatusToggle = (specialistId, currentStatus) => {
        toggleStatus.mutate({ specialistId, isActive: currentStatus })
    }

    const handleDeleteSpecialist = (specialistId, specialistName) => {
        if (window.confirm(`Are you sure you want to remove ${specialistName} from the specialists list?`)) {
            deleteSpecialist.mutate(specialistId)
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
                    <p className="text-red-600">Failed to load specialists</p>
                    <Button onClick={() => window.location.reload()} className="mt-4">
                        Retry
                    </Button>
                </div>
            </RoleGuard>
        )
    }

    const activeSpecialists = specialists.filter(s => s.isActive).length
    const totalEarnings = specialists.reduce((sum, s) => sum + (s.totalEarnings || 0), 0)
    const totalSessions = specialists.reduce((sum, s) => sum + (s.completedSessions || 0), 0)
    const totalPatients = specialists.reduce((sum, s) => sum + (s.totalPatients || 0), 0)

    return (
        <RoleGuard requiredRoles={[USER_ROLES.ADMIN, USER_ROLES.SITE_ADMIN]}>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Specialist Management</h1>
                        <p className="text-gray-600 mt-2">Manage skin specialists and their consultation details.</p>
                    </div>
                    <Button asChild>
                        <Link href="/admin/specialists/add" className="flex items-center gap-2">
                            <Plus className="w-4 h-4" />
                            Add Specialist
                        </Link>
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Total Specialists</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">{specialists.length}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Active Specialists</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">{activeSpecialists}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Total Sessions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">{totalSessions}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Total Patients</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-purple-600">{totalPatients}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-gray-600">Total Earnings</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-teal-600">
                                ₹{totalEarnings.toLocaleString()}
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

                {/* Specialists Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>Specialists</CardTitle>
                        <CardDescription>
                            {specialists.length} specialist{specialists.length !== 1 ? 's' : ''} found
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Specialist</TableHead>
                                        <TableHead>Contact</TableHead>
                                        <TableHead>Commission</TableHead>
                                        <TableHead>Patients</TableHead>
                                        <TableHead>Sessions</TableHead>
                                        <TableHead>Earnings</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-12"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {specialists.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                                                No specialists found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        specialists.map((specialist, index) => (
                                            <TableRow key={specialist._id || `specialist-${index}`}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Avatar className="w-10 h-10">
                                                            <AvatarImage src={specialist.profilePhoto} />
                                                            <AvatarFallback className="bg-teal-100 text-teal-700">
                                                                {specialist.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || 'SP'}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-medium text-gray-900">
                                                                {specialist.name}
                                                            </p>
                                                            <p className="text-sm text-gray-500">{specialist.email}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="space-y-1">
                                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                                            <Mail className="w-3 h-3" />
                                                            {specialist.email}
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                                            <Phone className="w-3 h-3" />
                                                            {specialist.phoneNumber}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className="bg-purple-100 text-purple-700" variant="secondary">
                                                        {specialist.commissionPercentage}%
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Users className="w-4 h-4 text-gray-400" />
                                                        <span className="font-medium">{specialist.totalPatients || 0}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <CheckCircle2 className="w-4 h-4 text-gray-400" />
                                                        <span className="font-medium">{specialist.completedSessions || 0}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <IndianRupee className="w-4 h-4 text-gray-400" />
                                                        <span className="font-medium">₹{(specialist.totalEarnings || 0).toLocaleString()}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={specialist.isActive ? "default" : "secondary"}
                                                        className={specialist.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}
                                                    >
                                                        {specialist.isActive ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                                <MoreVertical className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/admin/specialists/${specialist._id}/edit`} className="flex items-center gap-2">
                                                                    <Edit className="h-4 w-4" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/admin/payouts?specialistId=${specialist._id}`} className="flex items-center gap-2">
                                                                    <IndianRupee className="h-4 w-4" />
                                                                    View Payouts
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleStatusToggle(specialist._id, specialist.isActive)}
                                                                className="flex items-center gap-2"
                                                            >
                                                                {specialist.isActive ? (
                                                                    <>
                                                                        <UserX className="h-4 w-4" />
                                                                        Deactivate
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <UserCheck className="h-4 w-4" />
                                                                        Activate
                                                                    </>
                                                                )}
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem
                                                                onClick={() => handleDeleteSpecialist(specialist._id, specialist.name)}
                                                                className="flex items-center gap-2 text-red-600"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                                Delete
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        {pagination.pages > 1 && (
                            <div className="flex items-center justify-between mt-6">
                                <p className="text-sm text-muted-foreground">
                                    Showing {(page - 1) * limit + 1} to {Math.min(page * limit, pagination.total || 0)} of {pagination.total || 0}
                                </p>
                                <div className="flex items-center space-x-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(page - 1)}
                                        disabled={page <= 1}
                                    >
                                        Previous
                                    </Button>
                                    <span className="text-sm">Page {page} of {pagination.pages || 1}</span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(page + 1)}
                                        disabled={page >= (pagination.pages || 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </RoleGuard>
    )
}
