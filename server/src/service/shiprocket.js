import axios from 'axios'
import config from '../config/config.js'

export default {
    async getToken() {
        try {
            console.log('=== SHIPROCKET AUTH DEBUG ===')
            console.log('API URL:', config.shiprocket.apiUrl)
            console.log('Email:', config.shiprocket.email)
            console.log('Email type:', typeof config.shiprocket.email)
            console.log('Email length:', config.shiprocket.email?.length)
            console.log('Password:', config.shiprocket.password?.substring(0, 10) + '...')
            console.log('Password type:', typeof config.shiprocket.password)
            console.log('Password length:', config.shiprocket.password?.length)
            console.log('Has quotes?', config.shiprocket.email?.startsWith('"') || config.shiprocket.password?.startsWith('"'))

            const response = await axios.post(`${config.shiprocket.apiUrl}/auth/login`, {
                email: config.shiprocket.email,
                password: config.shiprocket.password
            })

            console.log('✅ ShipRocket authentication successful')
            return response.data.token
        } catch (err) {
            console.error('❌ ShipRocket authentication failed')
            console.error('Error:', err.response?.data || err.message)
            throw new Error(`Failed to authenticate with error: ${err.response?.data?.message || err.message}`)
        }
    },

    async createOrder(orderData, token) {
        try {
            const response = await axios.post(`${config.shiprocket.apiUrl}/orders/create/adhoc`, orderData, {
                headers: { Authorization: `Bearer ${token}` }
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
                headers: { Authorization: `Bearer ${token}` }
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
