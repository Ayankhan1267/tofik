import { apiClient } from '../lib/api';
import { buildQueryString } from '../lib/utils'; // Assuming buildQueryString is in utils

export const payoutService = {
    // ============================================
    // SPECIALIST
    // ============================================

    /**
     * Create a new payout request.
     * @param {object} payoutData - The data for the payout request.
     * @returns {Promise<object>}
     */
    createPayoutRequest: (payoutData) => {
        return apiClient.post('/specialist/payouts', payoutData);
    },

    /**
     * Get payouts for the current specialist.
     * @param {object} params - Query parameters for pagination and filtering (e.g., { page, limit, status }).
     * @returns {Promise<object>}
     */
    getSpecialistPayouts: (params = {}) => {
        return apiClient.get(`/specialist/payouts${buildQueryString(params)}`);
    },

    // ============================================
    // ADMIN
    // ============================================

    /**
     * Get all payouts for admin.
     * @param {object} params - Query parameters for pagination and filtering (e.g., { page, limit, status, specialistId }).
     * @returns {Promise<object>}
     */
    getAdminPayouts: (params = {}) => {
        return apiClient.get(`/admin/payouts${buildQueryString(params)}`);
    },

    /**
     * Approve a payout request.
     * @param {string} payoutId - The ID of the payout to approve.
     * @returns {Promise<object>}
     */
    approvePayout: (payoutId) => {
        return apiClient.patch(`/admin/payouts/${payoutId}/approve`);
    },

    /**
     * Mark a payout as paid.
     * @param {string} payoutId - The ID of the payout.
     * @param {string} transactionId - The transaction ID.
     * @returns {Promise<object>}
     */
    markPayoutAsPaid: (payoutId, transactionId) => {
        return apiClient.patch(`/admin/payouts/${payoutId}/pay`, { transactionId });
    },

    /**
     * Reject a payout request.
     * @param {string} payoutId - The ID of the payout to reject.
     * @param {string} reason - The reason for rejection.
     * @returns {Promise<object>}
     */
    rejectPayout: (payoutId, reason) => {
        return apiClient.patch(`/admin/payouts/${payoutId}/reject`, { reason });
    },
};
