'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AdminPayoutsTable from '@/components/payouts/AdminPayoutsTable';
import { Suspense } from 'react';

const AdminPayoutsPage = () => {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Manage Payouts</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle>All Payout Requests</CardTitle>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<div>Loading...</div>}>
                        <AdminPayoutsTable />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminPayoutsPage;
