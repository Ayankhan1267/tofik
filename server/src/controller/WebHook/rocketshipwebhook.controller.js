import orderModel from '../../models/order.model.js';
import httpResponse from '../../util/httpResponse.js';
import responseMessage from '../../constant/responseMessage.js';
import { EOrderStatus } from '../../constant/application.js';

export default {
    handleShiprocketWebhook: async (req, res, next) => {
        try {
            const { awb, courier_name, current_status, current_status_id, shipment_status, shipment_id, sr_order_id } = req.body;

            console.log('Webhook Payload:', req.body);
            console.log('WEBHOOK CALL', shipment_status, sr_order_id);

            if (!shipment_id && !sr_order_id) {
                console.error('Invalid webhook payload: Missing shipment_id and order_id', req.body);
                return httpResponse(req, res, 200, 'Invalid payload: shipment_id and order_id are missing');
            }

            const query = {};
            // if (shipment_id) query['trackingDetails.shipment_id'] = shipment_id;
            if (order_id) query['trackingDetails.order_id'] = sr_order_id;

            const order = await orderModel.findOne({ $or: [query] });

            if (!order) {
                console.error(`Order not found for AWB: ${awb}, Shipment ID: ${shipment_id || 'N/A'}, Order ID: ${order_id || 'N/A'}`);
                return httpResponse(req, res, 200, 'Order not found');
            }

            let newStatus;
            switch (shipment_status?.toUpperCase()) {
                case 'IN TRANSIT':
                case 'REACHED AT DESTINATION HUB':
                case 'SHIPPED':
                    newStatus = EOrderStatus.SHIPPED;
                    if (!order.trackingDetails.shippedAt) {
                        order.trackingDetails.shippedAt = new Date();
                    }
                    break;
                case 'OUT FOR DELIVERY':
                    newStatus = EOrderStatus.SHIPPED;
                    if (!order.trackingDetails.shippedAt) {
                        order.trackingDetails.shippedAt = new Date();
                    }
                    break;
                case 'DELIVERED':
                    newStatus = EOrderStatus.DELIVERED;
                    order.trackingDetails.deliveredAt = new Date();
                    order.actualDeliveryDate = new Date();
                    break;
                case 'CANCELLED':
                    newStatus = EOrderStatus.CANCELLED;
                    order.cancellation = {
                        cancelledAt: new Date(),
                        reason: 'Cancelled via Shiprocket',
                        cancelledBy: 'system',
                        refundStatus: order.isPaid ? 'pending' : 'not_applicable',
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
                case 'RTO':
                case 'RTO DELIVERED':
                    newStatus = EOrderStatus.RETURNED;
                    break;
                default:
                    console.warn(`Unknown Shiprocket shipment_status: ${shipment_status}`);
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
                order_id: sr_order_id || order.trackingDetails.order_id,
                courier_company_id: order.trackingDetails.courier_company_id,
                onboarding_completed_now: order.trackingDetails.onboarding_completed_now,
                shippedAt: order.trackingDetails.shippedAt,
                deliveredAt: order.trackingDetails.deliveredAt,
            };

            if (newStatus && newStatus !== order.status) {
                order.status = newStatus;
            }

            await order.save();
            console.log(`Order ${order.orderNumber} updated to status ${newStatus} (Shipment ID: ${shipment_id || 'N/A'}, Order ID: ${order_id || 'N/A'})`);

            return httpResponse(req, res, 200, 'Webhook processed successfully');
        } catch (err) {
            console.error('Error processing Shiprocket webhook:', err);
            return httpResponse(req, res, 200, 'Error processing webhook', null, err.message);
        }
    },

    test: async (req, res, next) => {
        httpResponse(req, res, 200, responseMessage.SUCCESS, {
            message: "test Webhook"
        })
    }
};