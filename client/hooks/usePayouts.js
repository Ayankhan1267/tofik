import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { payoutService } from '../services/payoutService';
import { handleApiError } from '../lib/api';
import { toast } from 'sonner';

export const payoutKeys = {
    root: ['payouts'],
    specialist: (params = {}) => [...payoutKeys.root, 'specialist', params],
    admin: (params = {}) => [...payoutKeys.root, 'admin', params],
};

// ============================================
// SPECIALIST HOOKS
// ============================================

/**
 * Hook to create a new payout request.
 */
export const useCreatePayoutRequest = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: payoutService.createPayoutRequest,
        onSuccess: () => {
            toast.success('Payout request submitted successfully!');
            queryClient.invalidateQueries({ queryKey: payoutKeys.specialist() });
            // Also invalidate dashboard data to update available balance
            queryClient.invalidateQueries({ queryKey: ['specialist', 'consultations', 'dashboard'] });
        },
        onError: handleApiError,
    });
};

/**
 * Hook to get payouts for the current specialist.
 * @param {object} params - Query parameters for pagination and filtering.
 */
export const useGetSpecialistPayouts = (params) => {
    return useQuery({
        queryKey: payoutKeys.specialist(params),
        queryFn: () => payoutService.getSpecialistPayouts(params),
        keepPreviousData: true,
        select: (data) => data.data, // Select the nested data object
    });
};

// ============================================
// ADMIN HOOKS (to be used in Phase 2)
// ============================================

/**
 * Hook to get all payouts for admin view.
 * @param {object} params - Query parameters for pagination and filtering.
 */
export const useGetAdminPayouts = (params) => {
    return useQuery({
        queryKey: payoutKeys.admin(params),
        queryFn: () => payoutService.getAdminPayouts(params),
        keepPreviousData: true,
        select: (data) => data.data,
    });
};

/**
 * Hook for admin to approve a payout.
 */
export const useApprovePayout = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: payoutService.approvePayout,
        onSuccess: () => {
            toast.success('Payout approved!');
            queryClient.invalidateQueries({ queryKey: payoutKeys.admin() });
        },
        onError: handleApiError,
    });
};

/**
 * Hook for admin to mark a payout as paid.
 */
export const useMarkPayoutAsPaid = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ payoutId, transactionId }) => payoutService.markPayoutAsPaid(payoutId, transactionId),
        onSuccess: () => {
            toast.success('Payout marked as paid!');
            queryClient.invalidateQueries({ queryKey: payoutKeys.admin() });
        },
        onError: handleApiError,
    });
};

/**
 * Hook for admin to reject a payout.
 */
export const useRejectPayout = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ payoutId, reason }) => payoutService.rejectPayout(payoutId, reason),
        onSuccess: () => {
            toast.success('Payout rejected!');
            queryClient.invalidateQueries({ queryKey: payoutKeys.admin() });
        },
        onError: handleApiError,
    });
};
