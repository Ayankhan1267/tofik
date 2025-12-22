'use client';

import React from 'react';
import PayoutRequestForm from '@/components/payouts/PayoutRequestForm';
import PayoutHistory from '@/components/payouts/PayoutHistory';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useDashboardStats } from '@/hooks/useConsultations';
import { Skeleton } from '@/components/ui/skeleton';

const PayoutsPage = () => {
    const { data: stats, isLoading: statsLoading, error: statsError } = useDashboardStats();

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
        }).format(amount || 0);
    };

    const StatsCard = ({ title, value, isLoading }) => (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <Skeleton className="h-8 w-3/4" />
                ) : (
                    <p className="text-2xl font-bold">{formatCurrency(value)}</p>
                )}
            </CardContent>
        </Card>
    );

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Payouts</h1>
            
            {statsError && (
                <div className="text-red-500">Failed to load dashboard stats. Please try again later.</div>
            )}

            {/* Earnings Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatsCard 
                    title="Available for Payout" 
                    value={stats?.availableBalance} 
                    isLoading={statsLoading} 
                />
                <StatsCard 
                    title="Total Withdrawn" 
                    value={stats?.withdrawnAmount} 
                    isLoading={statsLoading} 
                />
                <StatsCard 
                    title="Lifetime Earnings" 
                    value={stats?.totalEarnings} 
                    isLoading={statsLoading} 
                />
            </div>

            {/* Payout Request Form Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Request a Payout</CardTitle>
                </CardHeader>
                <CardContent>
                    <PayoutRequestForm availableBalance={stats?.availableBalance} />
                </CardContent>
            </Card>

            {/* Payout History Section */}
            <Card>
                <CardHeader>
                    <CardTitle>Payout History</CardTitle>
                </CardHeader>
                <CardContent>
                    <PayoutHistory />
                </CardContent>
            </Card>
        </div>
    );
};

export default PayoutsPage;
