'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Search, Eye, Loader2, Users } from 'lucide-react'
import { useAdminConsultations } from '@/hooks/useConsultations'
import { format } from 'date-fns'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { TransferConsultationDialog } from '@/components/admin/TransferConsultationDialog'

const consultationStatuses = ['completed', 'pending', 'accepted', 'rejected', 'cancelled']

export default function AdminConsultationsPage() {
    const router = useRouter()
    const [activeTab, setActiveTab] = useState('completed')
    const [page, setPage] = useState(1)
    const [searchTerm, setSearchTerm] = useState('')
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
    const [transferringConsultation, setTransferringConsultation] = useState(null)
    const limit = 10

    // Debounce search term
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm)
            setPage(1) // Reset to first page on new search
        }, 500)

        return () => {
            clearTimeout(handler)
        }
    }, [searchTerm])

    const queryParams = useMemo(() => ({
        page,
        limit,
        status: activeTab,
        search: debouncedSearchTerm || undefined
    }), [page, limit, activeTab, debouncedSearchTerm])

    const { data, isLoading, isError, error, refetch } = useAdminConsultations(queryParams)

    const consultations = data?.consultations || []
    const pagination = data?.pagination || {}

    // Helper for display name
    const getPatientDisplayName = (consultation) => {
        if (consultation.fullName) return consultation.fullName;
        if (consultation.user?.firstName && consultation.user?.lastName) return `${consultation.user.firstName} ${consultation.user.lastName}`;
        if (consultation.user?.firstName) return consultation.user.firstName;
        if (consultation.user?.lastName) return consultation.user.lastName;
        return 'N/A';
    };

    // Helper for avatar initials
    const getPatientInitials = (consultation) => {
        if (consultation.fullName) return consultation.fullName.charAt(0).toUpperCase();
        if (consultation.user?.firstName) return consultation.user.firstName.charAt(0).toUpperCase();
        return 'N';
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A'
        return format(new Date(dateString), 'MMM dd, yyyy')
    }

    const formatTime = (timeString) => {
        if (!timeString) return 'N/A';
        // Assuming timeString is in "HH:mm" format (24-hour)
        const [hourStr, minutes] = timeString.split(':');
        const hour = parseInt(hourStr, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const formattedHour = hour % 12 || 12; // Convert 0 to 12 for 12 AM
        return `${formattedHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
    }

    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case 'pending':
                return 'secondary';
            case 'accepted':
                return 'default'; // Or a custom 'info'
            case 'completed':
                return 'success';
            case 'rejected':
            case 'cancelled':
                return 'destructive';
            default:
                return 'outline';
        }
    };

    const handleViewSkinProfile = (consultationId) => {
        router.push(`/admin/consultations/${consultationId}`);
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold">Consultations</CardTitle>
                    <CardDescription>
                        View and manage all patient consultations.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
                        <div className="relative w-full md:w-auto">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
                            <Input
                                type="text"
                                placeholder="Search by patient name or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full md:w-[300px] pl-9"
                            />
                        </div>
                    </div>

                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="grid w-full grid-cols-5 md:w-fit mb-4">
                            {consultationStatuses.map(status => (
                                <TabsTrigger key={status} value={status} className="capitalize">
                                    {status}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        
                        {consultationStatuses.map(status => (
                            <TabsContent key={status} value={status}>
                                {isLoading ? (
                                    <div className="flex justify-center items-center h-64">
                                        <Loader2 className="h-12 w-12 animate-spin text-teal-600" />
                                    </div>
                                ) : isError ? (
                                    <div className="text-center py-10 text-red-500">
                                        <h2 className="text-xl font-semibold">Error loading consultations</h2>
                                        <p>{error?.message || 'Something went wrong.'}</p>
                                        <Button onClick={() => refetch()} className="mt-4">Retry</Button>
                                    </div>
                                ) : consultations.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-64 text-center text-gray-500">
                                        <Users className="w-16 h-16 mb-4" />
                                        <h3 className="text-xl font-semibold">No {status} consultations found</h3>
                                        <p className="mt-1">There are no consultations matching this status.</p>
                                    </div>
                                ) : (
                                    <div className="border rounded-lg overflow-hidden">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="min-w-[200px] font-semibold">Patient</TableHead>
                                                    <TableHead className="min-w-[150px] font-semibold">Consultation Number</TableHead>
                                                    <TableHead className="min-w-[180px] font-semibold">Scheduled Time</TableHead>
                                                    <TableHead className="min-w-[150px] font-semibold">Assigned Specialist</TableHead>
                                                    <TableHead className="w-[120px] font-semibold">Status</TableHead>
                                                    <TableHead className="text-right font-semibold">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {consultations.map((consultation) => (
                                                    <TableRow key={consultation._id}>
                                                        <TableCell>
                                                            <div className="flex items-center gap-3">
                                                                <Avatar className="h-9 w-9">
                                                                    <AvatarFallback>
                                                                        {getPatientInitials(consultation)}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div>
                                                                    <p className="font-medium">{getPatientDisplayName(consultation)}</p>
                                                                    <p className="text-sm text-gray-500">{consultation.user?.email}</p>
                                                                    <p className="text-xs text-gray-500">{consultation.user?.phoneNumber}</p>
                                                                </div>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="font-medium">{consultation.consultationNumber}</TableCell>
                                                        <TableCell>
                                                            <p>{formatDate(consultation.scheduledDate)}</p>
                                                            <p className="text-sm text-gray-500">{formatTime(consultation.scheduledTime)}</p>
                                                        </TableCell>
                                                        <TableCell>{consultation.assignedSpecialist?.name || 'N/A'}</TableCell>
                                                        <TableCell>
                                                            <Badge variant={getStatusBadgeVariant(consultation.status)} className="capitalize">
                                                                {consultation.status}
                                                            </Badge>
                                                        </TableCell>
                                                         <TableCell className="text-right">
                                                            <div className="flex items-center justify-end gap-2">
                                                                {(consultation.status === 'pending' || consultation.status === 'accepted') && (
                                                                    <Button
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => setTransferringConsultation(consultation)}
                                                                        className="border-teal-600 text-teal-600 hover:bg-teal-50"
                                                                    >
                                                                        Transfer
                                                                    </Button>
                                                                )}
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => handleViewSkinProfile(consultation._id)}
                                                                >
                                                                    <Eye className="h-4 min-w-4 mr-2" />
                                                                    View
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                )}
                                
                                {/* Pagination Controls */}
                                {pagination.pages > 1 && (
                                    <div className="flex items-center justify-between mt-6">
                                        <p className="text-sm text-gray-600">
                                            Page {page} of {pagination.pages}
                                        </p>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage(page - 1)}
                                                disabled={page <= 1 || isLoading}
                                            >
                                                Previous
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setPage(page + 1)}
                                                disabled={page >= pagination.pages || isLoading}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </TabsContent>
                        ))}
                    </Tabs>
                </CardContent>
            </Card>

            {transferringConsultation && (
                <TransferConsultationDialog
                    open={!!transferringConsultation}
                    onOpenChange={(open) => !open && setTransferringConsultation(null)}
                    consultationId={transferringConsultation._id}
                    currentSpecialistId={transferringConsultation.assignedSpecialist?._id}
                />
            )}
        </div>
    )
}
