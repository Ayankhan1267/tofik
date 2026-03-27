import orderModel from '../../models/order.model.js';
import httpResponse from '../../util/httpResponse.js';
import httpError from '../../util/httpError.js';
import responseMessage from '../../constant/responseMessage.js';
import { EOrderStatus, EPaymentMethod } from '../../constant/application.js';
import config from '../../config/config.js';

export default {
    handleShiprocketWebhook: async (req, res, next) => {
        try {
            const webhookToken = req.headers['x-api-key'] || req.headers['x-shiprocket-token'] || req.query.token || req.body.token;

            // Validate webhook token
            if (config.shiprocket.webhookToken && webhookToken !== config.shiprocket.webhookToken) {
                console.error('❌ Invalid webhook token. Expected:', config.shiprocket.webhookToken?.substring(0, 10) + '...');
                return httpResponse(req, res, 401, 'Unauthorized: Invalid webhook token');
            }

            const { awb, courier_name, current_status, current_status_id, shipment_status, shipment_id, sr_order_id, order_id } = req.body;

            console.log('✅ Webhook received from ShipRocket');
            console.log('Order ID:', order_id, '| SR Order ID:', sr_order_id, '| Status:', shipment_status);

            if (!sr_order_id && !order_id) {
                console.error('Invalid webhook payload: At least one of sr_order_id or order_id is required', req.body);
                return httpResponse(req, res, 400, 'Invalid payload: At least one of sr_order_id or order_id is required');
            }

            const query = [];
            if (order_id) query.push({ orderNumber: order_id });
            if (sr_order_id) query.push({ 'trackingDetails.order_id': Number(sr_order_id) });

            const order = await orderModel.findOne({ $or: query });

            if (!order) {
                console.error(`Order not found for AWB: ${awb}, Shipment ID: ${shipment_id || 'N/A'}, Order ID: ${sr_order_id || order_id || 'N/A'}`);
                return httpResponse(req, res, 404, 'Order not found');
            }

            let newStatus;
            const status = typeof shipment_status === 'string' ? shipment_status.toUpperCase() : null;
            switch (status) {
                case 'IN TRANSIT':
                case 'REACHED AT DESTINATION HUB':
                case 'SHIPPED':
                    newStatus = EOrderStatus.SHIPPED;
                    if (!order.trackingDetails.shippedAt) {
                        order.trackingDetails.shippedAt = new Date();
                    }
                    break;
                case 'OUT FOR DELIVERY':
                    newStatus = EOrderStatus.PROCESSING;
                    if (!order.trackingDetails.shippedAt) {
                        order.trackingDetails.shippedAt = new Date();
                    }
                    break;
                case 'DELIVERED':
                    newStatus = EOrderStatus.DELIVERED;
                    order.trackingDetails.deliveredAt = new Date();
                    order.actualDeliveryDate = new Date();
                    break;
                case 'CANCELLED': {
                    newStatus = EOrderStatus.CANCELLED;
                    // COD advance is forfeited if already shipped; refundable if cancelled pre-shipment
                    const codPostShipment = order.payment?.method === EPaymentMethod.COD && !!order.trackingDetails?.shippedAt
                    order.cancellation = {
                        cancelledAt: new Date(),
                        reason: 'Cancelled via Shiprocket',
                        cancelledBy: 'system',
                        refundStatus: (order.isPaid && !codPostShipment) ? 'pending' : 'not_applicable',
                    };
                    if (order.type === 'subscription') {
                        order.subscription.isActive = false;
                        order.subscription.modificationHistory.push({
                            action: 'cancel',
                            reason: 'Cancelled via Shiprocket',
                            details: { cancelledBy: 'system' },
                        });
                    }
                    break;
                }
                case 'RTO':
                case 'RTO DELIVERED':
                    newStatus = EOrderStatus.RETURNED;
                    // RTO = shipped but not delivered — COD advance is forfeited (non-refundable)
                    order.cancellation = {
                        cancelledAt: new Date(),
                        reason: 'Returned to origin',
                        cancelledBy: 'system',
                        refundStatus: order.payment?.method === EPaymentMethod.COD ? 'not_applicable' : (order.isPaid ? 'pending' : 'not_applicable'),
                    };
                    break;
                default:
                    console.warn(`Unknown Shiprocket shipment_status: ${shipment_status || 'undefined'}`);
                    newStatus = order.status;
            }

            // Update tracking details
            order.trackingDetails = {
                ...order.trackingDetails,
                awb_code: awb || order.trackingDetails.awb_code,
                courier_name: courier_name || order.trackingDetails.courier_name,
                status: current_status || order.trackingDetails.status,
                status_code: current_status_id || order.trackingDetails.status_code,
                shipment_id: shipment_id || order.trackingDetails.shipment_id,
                order_id: sr_order_id ? Number(sr_order_id) : order.trackingDetails.order_id,
                courier_company_id: order.trackingDetails.courier_company_id,
                onboarding_completed_now: order.trackingDetails.onboarding_completed_now,
                shippedAt: order.trackingDetails.shippedAt,
                deliveredAt: order.trackingDetails.deliveredAt,
            };

            if (newStatus !== order.status) {
                order.status = newStatus;
            }

            await order.save();
            console.log(`Order ${order.orderNumber} updated to status ${newStatus} (Shipment ID: ${shipment_id || 'N/A'}, Order ID: ${order_id || sr_order_id || 'N/A'})`);

            return httpResponse(req, res, 200, 'Webhook processed successfully');
        } catch (err) {
            console.error('Error processing Shiprocket webhook:', err);
            return httpError(next, err, req, 500);
        }
    },

    test: async (req, res, next) => {
        httpResponse(req, res, 200, responseMessage.SUCCESS, {
            message: "test Webhook"
        })
    }
};