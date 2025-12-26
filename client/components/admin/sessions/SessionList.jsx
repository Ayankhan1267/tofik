'use client'

import { useState, useMemo, useEffect } from 'react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Search, Loader2, Users, Eye } from 'lucide-react'
import { useAdminSessions } from '@/hooks/useSessions'
import { Badge } from '@/components/ui/badge'
import MarkPaymentDialog from './MarkPaymentDialog'

const sessionStatuses = ['completed', 'scheduled', 'in_progress', 'cancelled']

export default function SessionsList() {
    const [activeTab, setActiveTab] = useState('completed')
    const [page, setPage] = useState(1)
    const [selectedSession, setSelectedSession] = useState(null)
    const [isPaymentDialogOpen, setPaymentDialogOpen] = useState(false)
    const limit = 10

    const queryParams = useMemo(() => ({
        page,
        limit,
        status: activeTab,
    }), [page, limit, activeTab])

    const { data, isLoading, isError, error, refetch } = useAdminSessions(queryParams)

    const sessions = data?.sessions || []
    const pagination = data?.pagination || {}

    const getPaymentStatus = (session) => {
        if (session.sessionAmount > 0) {
            return { text: 'Paid', variant: 'success' }
        }
        return { text: 'Not Paid', variant: 'destructive' }
    }
    
    const handleMarkPayment = (session) => {
        setSelectedSession(session)
        setPaymentDialogOpen(true)
    }

    const formatDuration = (seconds) => {
        if (seconds === 0) return '0s';
        if (!seconds) return 'N/A';
        const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
        const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
        const s = Math.floor(seconds % 60).toString().padStart(2, '0');
        if(h > 0) return `${h}h ${m}m ${s}s`;
        if(m > 0) return `${m}m ${s}s`;
        return `${s}s`;
    }

    return (
        <>
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-2xl font-bold">Sessions</CardTitle>
                        <CardDescription>
                            View and manage all video sessions.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                            <TabsList className="grid w-full grid-cols-4 md:w-fit mb-4">
                                {sessionStatuses.map(status => (
                                    <TabsTrigger key={status} value={status} className="capitalize">
                                        {status.replace('_', ' ')}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                            
                            {sessionStatuses.map(status => (
                                <TabsContent key={status} value={status}>
                                    {isLoading ? (
                                        <div className="flex justify-center items-center h-64">
                                            <Loader2 className="h-12 w-12 animate-spin text-teal-600" />
                                        </div>
                                    ) : isError ? (
                                        <div className="text-center py-10 text-red-500">
                                            <h2 className="text-xl font-semibold">Error loading sessions</h2>
                                            <p>{error?.message || 'Something went wrong.'}</p>
                                            <Button onClick={() => refetch()} className="mt-4">Retry</Button>
                                        </div>
                                    ) : sessions.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center h-64 text-center text-gray-500">
                                            <Users className="w-16 h-16 mb-4" />
                                            <h3 className="text-xl font-semibold">No {status.replace('_', ' ')} sessions found</h3>
                                            <p className="mt-1">There are no sessions matching this status.</p>
                                        </div>
                                    ) : (
                                        <div className="border rounded-lg overflow-hidden">
                                            <Table>
                                                <TableHeader>
                                                    <TableRow>
                                                        <TableHead>Consultation ID</TableHead>
                                                        <TableHead>Patient</TableHead>
                                                        <TableHead>Payment Status</TableHead>
                                                        <TableHead>Actions</TableHead>
                                                        {/* <TableHead>Specialist</TableHead> */}
                                                        <TableHead>Specialist</TableHead>
                                                        <TableHead>User</TableHead>
                                                        <TableHead>Session Amount</TableHead>
                                                        <TableHead>Specialist Earning</TableHead>
                                                        <TableHead>Platform Fee</TableHead>
                                                        <TableHead>Duration</TableHead>
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {sessions.map((session) => {
                                                        const paymentStatus = getPaymentStatus(session);
                                                        return (
                                                            <TableRow key={session._id}>
                                                                <TableCell>{session.consultation?.consultationNumber || 'N/A'}</TableCell>
                                                                <TableCell>{session.consultation?.fullName || 'N/A'}</TableCell>
                                                                <TableCell>
                                                                    <Badge variant={paymentStatus.variant}>{paymentStatus.text}</Badge>
                                                                </TableCell>
                                                                <TableCell >
                                                                    {session.status === 'completed' && (
                                                                        <Button
                                                                            variant={session.sessionAmount > 0 ? "outline" : "default"}
                                                                            size="sm"
                                                                            onClick={() => handleMarkPayment(session)}
                                                                            disabled={session.sessionAmount > 0}
                                                                        >
                                                                            {session.sessionAmount > 0 ? 'Paid' : 'Mark Payment'}
                                                                        </Button>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div>{session.specialist?.name}</div>
                                                                    <div className="text-sm text-gray-500">{session.specialist?.phoneNumber}</div>
                                                                </TableCell>
                                                                <TableCell>
                                                                    <div>{session.user?.firstName} {session.user?.lastName}</div>
                                                                    <div className="text-sm text-gray-500">{session.user?.phoneNumber}</div>
                                                                </TableCell>
                                                                <TableCell>₹{session.sessionAmount}</TableCell>
                                                                <TableCell>₹{session.specialistEarning}</TableCell>
                                                                <TableCell>₹{session.platformFee}</TableCell>
                                                                <TableCell>{formatDuration(session.duration)}</TableCell>
                                                                {/* <TableCell className="text-right">
                                                                    <Button
                                                                        variant={session.sessionAmount > 0 ? "outline" : "default"}
                                                                        size="sm"
                                                                        onClick={() => handleMarkPayment(session)}
                                                                        disabled={session.sessionAmount > 0}
                                                                    >
                                                                        {session.sessionAmount > 0 ? 'Paid' : 'Mark Payment'}
                                                                    </Button>
                                                                </TableCell> */}
                                                            </TableRow>
                                                        )}
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    )}
                                    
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
            </div>
            {selectedSession && (
                <MarkPaymentDialog
                    session={selectedSession}
                    isOpen={isPaymentDialogOpen}
                    onClose={() => {
                        setPaymentDialogOpen(false)
                        setSelectedSession(null)
                    }}
                />
            )}
        </>
    )
}
