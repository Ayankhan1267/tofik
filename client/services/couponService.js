'use client'

import { apiClient } from '@/lib/api'

/**
 * Fetches all available coupons, with smart filtering based on the user.
 * @param {string} [userId] - Optional ID of the user to filter coupons for.
 * @returns {Promise<any>} The list of available coupons.
 */
export const getAvailableCoupons = (userId) => {
    let url = '/coupons/available'
    if (userId) {
        url += `?userId=${userId}`
    }
    return apiClient.get(url)
}
