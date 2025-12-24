'use client'

import { apiClient } from '../lib/api'

const buildQueryString = (params = {}) => {
    const query = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
            query.append(key, String(value))
        }
    })
    const qs = query.toString()
    return qs ? `?${qs}` : ''
}

export const adminCustomerService = {
    getCustomers: async (params = {}) => {
        return apiClient.get(`/admin/customers${buildQueryString(params)}`)
    },

    getAllCustomersForExport: async (filterParams = {}) => {
        let allCustomers = [];
        let currentPage = 1;
        let totalPages = 1;

        do {
            const params = {
                ...filterParams,
                page: currentPage,
                limit: 50, // Fetch in chunks of 50 as suggested
            };
            
            const response = await adminCustomerService.getCustomers(params);
            
            if (response?.data?.customers && response.data.customers.length > 0) {
                allCustomers = allCustomers.concat(response.data.customers);
                totalPages = response.data.pagination.total || 1;
            } else {
                // No more customers found, break the loop
                break;
            }
            
            currentPage++;
        } while (currentPage <= totalPages);

        return allCustomers;
    },

    getCustomerDetails: async (userId) => {
        return apiClient.get(`/admin/customers/${userId}`)
    },

    getCustomerOrders: async (userId, params = {}) => {
        return apiClient.get(`/admin/customers/${userId}/orders${buildQueryString(params)}`)
    },

    getCustomerReviews: async (userId, params = {}) => {
        return apiClient.get(`/admin/customers/${userId}/reviews${buildQueryString(params)}`)
    }
}
