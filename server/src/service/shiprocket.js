import axios from 'axios'
import config from '../config/config.js'

export default {
    async getToken() {
        try {
            const response = await axios.post(`${config.shiprocket.apiUrl}/auth/login`, {
                email: config.shiprocket.email,
                password: config.shiprocket.password
            })

            return response.data.token
        } catch (err) {
            throw new Error(`Failed to authenticate with error: ${err.response?.data?.message || err.message}`)
        }
    },

    async createOrder(orderData, token) {
        try {

            if (config.env !== 'production') {
                return {
                    order_id: Math.floor(Math.random() * 1000000),
                    channel_order_id: `dummy_${orderData.order_id}`,
                    shipment_id: Math.floor(Math.random() * 1000000),
                    status: "NEW",
                    status_code: 1,
                    onboarding_completed_now: 0,
                    awb_code: `DUMMY${Math.floor(Math.random() * 100000000)}`,
                    courier_company_id: 1,
                    courier_name: "Dummy Courier"
                }
            }

            const response = await axios.post(`${config.shiprocket.apiUrl}/orders/create/adhoc`, orderData, {
                headers: { Authorization: `Bearer ${token}}` }
            })
            return response.data
        } catch (err) {
            throw new Error(`Failed to create Shiprocket order with error: ${err.response?.data?.message || err.message}`)
        }
    },

    async requestPickup(shipmentId, token) {
        try {
            const response = await axios.post(
                `${config.shiprocket.apiUrl}/courier/generate/pickup`,
                { shipment_id: shipmentId },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )
            return response.data
        } catch (err) {
            throw new Error(`Failed to request pickup with error: ${err.response?.data?.message || err.message}`)
        }
    },

    async generateLabel(shipmentId, token) {
        try {
            const response = await axios.post(
                `${config.shiprocket.apiUrl}/manifests/generate`,
                { shipment_id: shipmentId },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            )
            return response.data
        } catch (err) {
            throw new Error(`Failed to generate label with error: ${err.response?.data?.message || err.message}`)
        }
    },

    async trackShipment(shipping_id, token) {
        try {
            const response = await axios.get(`${config.shiprocket.apiUrl}/courier/track/shipment/${shipping_id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            return response.data
        } catch (err) {
            throw new Error(`Failed to track shipment with error: ${err.response?.data?.message || err.message}`)
        }
    },

    async cancelOrder(orderIds, token) {
        try {
            if (!Array.isArray(orderIds) || orderIds.length === 0) {
                throw new Error('orderIds must be a non-empty array of Shiprocket order IDs')
            }
            const response = await axios.post(
                `${config.shiprocket.apiUrl}/orders/cancel`,
                { ids: orderIds },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            console.log('Shiprocket cancel order response:', response.data)
            return response.data
        } catch (err) {
            console.error('Shiprocket cancel order error:', err.response?.data || err.message)
            throw new Error(`Failed to cancel Shiprocket order: ${err.response?.data?.message || err.message}`)
        }
    },

    async getDetailsOfSpecificShipment(shipmentId, token) {
        try {
            const response = await axios.get(`${config.shiprocket.apiUrl}/shipments/${shipmentId}`, {
                headers: { Authorization: `Bearer ${token}}` }
            })

            return response.data
        } catch (err) {
            throw new Error(`Failed to cancel Shiprocket shipment: ${err.response?.data?.message || err.message}`)
        }
    },

    async cancelShipment(awbs, token) {
        try {
            if (!Array.isArray(awbs) || awbs.length === 0 || awbs.length > 2000) {
                throw new Error('awbs must be a non-empty array of up to 2000 AWB numbers')
            }
            const response = await axios.post(
                `${config.shiprocket.apiUrl}/orders/cancel/shipment/awbs`,
                { awbs },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    }
                }
            )
            return response.data
        } catch (err) {
            throw new Error(`Failed to cancel Shiprocket shipment: ${err.response?.data?.message || err.message}`)
        }
    }
}
