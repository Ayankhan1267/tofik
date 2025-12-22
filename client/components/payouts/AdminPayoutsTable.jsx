'use client';

import React, { useState } from 'react';
import { useGetAdminPayouts, useApprovePayout, useRejectPayout, useMarkPayoutAsPaid } from '@/hooks/usePayouts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { List, Check, X, Send } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import RejectPayoutModal from './RejectPayoutModal';
import MarkAsPaidModal from './MarkAsPaidModal';

const PayoutsDataTable = ({ status, page, setPage }) => {
    const searchParams = useSearchParams();
    const specialistId = searchParams.get('specialistId');
    
    const { data, isLoading, error } = useGetAdminPayouts({ status, page, limit: 10, specialistId });
    const approveMutation = useApprovePayout();
    const rejectMutation = useRejectPayout();
    const markAsPaidMutation = useMarkPayoutAsPaid();

    const [isRejectModalOpen, setRejectModalOpen] = useState(false);
    const [isPaidModalOpen, setPaidModalOpen] = useState(false);
    const [selectedPayout, setSelectedPayout] = useState(null);

    const handleApprove = (payoutId) => {
        approveMutation.mutate(payoutId);
    };

    const handleOpenRejectModal = (payout) => {
        setSelectedPayout(payout);
        setRejectModalOpen(true);
    };

    const handleConfirmReject = (payoutId, reason) => {
        rejectMutation.mutate({ payoutId, reason }, {
            onSuccess: () => {
                setRejectModalOpen(false);
                setSelectedPayout(null);
            }
        });
    };

    const handleOpenPaidModal = (payout) => {
        setSelectedPayout(payout);
        setPaidModalOpen(true);
    };

    const handleConfirmPaid = (payoutId, transactionId) => {
        markAsPaidMutation.mutate({ payoutId, transactionId }, {
            onSuccess: () => {
                setPaidModalOpen(false);
                setSelectedPayout(null);
            }
        });
    };

    const payouts = data?.payouts || [];
    const pagination = data?.pagination || {};

    const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);
    const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    const StatusBadge = ({ status }) => {
        const variant = {
            pending: 'default',
            approved: 'warning',
            paid: 'success',
            rejected: 'destructive',
        }[status];
        return <Badge variant={variant}>{status}</Badge>;
    };

    if (isLoading) {
        return <div className="space-y-2">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>;
    }
    if (error) {
        return <Alert variant="destructive"><AlertTitle>Error</AlertTitle><AlertDescription>Failed to load payouts.</AlertDescription></Alert>;
    }
    if (payouts.length === 0) {
        return (
            <div className="text-center py-10">
                <List className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No payouts found</h3>
                <p className="mt-1 text-sm text-gray-500">There are no {status} payouts.</p>
            </div>
        );
    }

    return (
        <div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Specialist</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {payouts.map((payout) => (
                        <TableRow key={payout._id}>
                            <TableCell>{formatDate(payout.requestedAt)}</TableCell>
                            <TableCell>
                                <div>{payout.specialist?.name}</div>
                                <div className="text-xs text-gray-500">{payout.specialist?.email}</div>
                            </TableCell>
                            <TableCell>{formatCurrency(payout.amount)}</TableCell>
                            <TableCell>{payout.paymentMethod.toUpperCase()}</TableCell>
                            <TableCell><StatusBadge status={payout.status} /></TableCell>
                            <TableCell className="space-x-2">
                                {payout.status === 'pending' && (
                                                                         <>
                                                                            <Button 
                                                                                size="sm" 
                                                                                variant="outline" 
                                                                                className="text-green-600"
                                                                                onClick={() => handleApprove(payout._id)}
                                                                                disabled={approveMutation.isLoading}
                                                                            >
                                                                                <Check className="w-4 h-4 mr-1" /> Approve
                                                                            </Button>
                                                                                                                     <Button 
                                                                                                                        size="sm" 
                                                                                                                        variant="outline" 
                                                                                                                        className="text-red-600"
                                                                                                                        onClick={() => handleOpenRejectModal(payout)}
                                                                                                                        disabled={rejectMutation.isLoading && selectedPayout?._id === payout._id}
                                                                                                                    >
                                                                                                                        <X className="w-4 h-4 mr-1" /> Reject
                                                                                                                    </Button>
                                                                                                                </>
                                                                                                                                            )}
                                                                                                                                            {payout.status === 'approved' && (
                                                                                                                                                <Button 
                                                                                                                                                    size="sm" 
                                                                                                                                                    variant="success"
                                                                                                                                                    onClick={() => handleOpenPaidModal(payout)}
                                                                                                                                                    disabled={markAsPaidMutation.isLoading && selectedPayout?._id === payout._id}
                                                                                                                                                >
                                                                                                                                                    <Send className="w-4 h-4 mr-1" /> Mark as Paid
                                                                                                                                                </Button>
                                                                                                                                            )}
                                                                                                                                        </TableCell>
                                                                                                                                    </TableRow>
                                                                                                                                ))}
                                                                                                                            </TableBody>
                                                                                                                        </Table>
                                                                                                                        <div className="flex items-center justify-end space-x-2 py-4">
                                                                                                                            <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</Button>
                                                                                                                            <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= pagination.pages}>Next</Button>
                                                                                                                        </div>
                                                                                                                        <RejectPayoutModal 
                                                                                                                            isOpen={isRejectModalOpen}
                                                                                                                            onOpenChange={setRejectModalOpen}
                                                                                                                            payout={selectedPayout}
                                                                                                                            onConfirm={handleConfirmReject}
                                                                                                                            isLoading={rejectMutation.isLoading}
                                                                                                                        />
                                                                                                                        <MarkAsPaidModal
                                                                                                                            isOpen={isPaidModalOpen}
                                                                                                                            onOpenChange={setPaidModalOpen}
                                                                                                                            payout={selectedPayout}
                                                                                                                            onConfirm={handleConfirmPaid}
                                                                                                                            isLoading={markAsPaidMutation.isLoading}
                                                                                                                        />
                                                                                                                    </div>    );
};


const AdminPayoutsTable = () => {
    const [pendingPage, setPendingPage] = useState(1);
    const [approvedPage, setApprovedPage] = useState(1);
    const [paidPage, setPaidPage] = useState(1);
    const [rejectedPage, setRejectedPage] = useState(1);

    return (
        <Tabs defaultValue="pending">
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="approved">Approved</TabsTrigger>
                <TabsTrigger value="paid">Paid</TabsTrigger>
                <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            <TabsContent value="pending"><PayoutsDataTable status="pending" page={pendingPage} setPage={setPendingPage} /></TabsContent>
            <TabsContent value="approved"><PayoutsDataTable status="approved" page={approvedPage} setPage={setApprovedPage} /></TabsContent>
            <TabsContent value="paid"><PayoutsDataTable status="paid" page={paidPage} setPage={setPaidPage} /></TabsContent>
            <TabsContent value="rejected"><PayoutsDataTable status="rejected" page={rejectedPage} setPage={setRejectedPage} /></TabsContent>
        </Tabs>
    );
};

export default AdminPayoutsTable;
