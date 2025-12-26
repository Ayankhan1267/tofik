'use client';

import React, { useState } from 'react';
import { useGetSpecialistPayouts } from '@/hooks/usePayouts';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { List } from 'lucide-react';

const PayoutsTable = ({ status, page, setPage }) => {
    const { data, isLoading, error } = useGetSpecialistPayouts({ status, page, limit: 10 });

    const payouts = data?.payouts || [];
    const pagination = data?.pagination || {};

    const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);
    const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

    const StatusBadge = ({ status }) => {
        const variant = {
            pending: 'default',
            approved: 'info',
            paid: 'success',
            rejected: 'destructive',
        }[status];
        return <Badge variant={variant}>{status}</Badge>;
    };

    if (isLoading) {
        return (
            <div className="space-y-2">
                {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
        );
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
                        <TableHead>Payout ID</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Method</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {payouts.map((payout) => (
                        <TableRow key={payout._id}>
                            <TableCell>{formatDate(payout.requestedAt)}</TableCell>
                            <TableCell>{payout.payoutNumber}</TableCell>
                            <TableCell>{formatCurrency(payout.amount)}</TableCell>
                            <TableCell>{payout.paymentMethod.toUpperCase()}</TableCell>
                            <TableCell><StatusBadge status={payout.status} /></TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            <div className="flex items-center justify-end space-x-2 py-4">
                <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</Button>
                <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= pagination.pages}>Next</Button>
            </div>
        </div>
    );
};

const PayoutHistory = () => {
    const [pendingPage, setPendingPage] = useState(1);
    const [paidPage, setPaidPage] = useState(1);
    const [rejectedPage, setRejectedPage] = useState(1);
    const [approvedPage, setApprovedPage] = useState(1);

    return (
        <Tabs defaultValue="pending">
            <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="approved">Approved</TabsTrigger>
                <TabsTrigger value="paid">Paid</TabsTrigger>
                <TabsTrigger value="rejected">Rejected</TabsTrigger>
            </TabsList>
            <TabsContent value="pending">
                <PayoutsTable status="pending" page={pendingPage} setPage={setPendingPage} />
            </TabsContent>
            <TabsContent value="approved">
                <PayoutsTable status="approved" page={approvedPage} setPage={setApprovedPage} />
            </TabsContent>
            <TabsContent value="paid">
                <PayoutsTable status="paid" page={paidPage} setPage={setPaidPage} />
            </TabsContent>
            <TabsContent value="rejected">
                <PayoutsTable status="rejected" page={rejectedPage} setPage={setRejectedPage} />
            </TabsContent>
        </Tabs>
    );
};

export default PayoutHistory;
