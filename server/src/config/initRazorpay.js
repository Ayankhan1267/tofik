import { RazorpayService } from '../service/razorpay.js';
import config from './config.js';

if (!config.payment.razorpay_key_id || !config.payment.razorpay_key_secret) {
  console.warn('Razorpay credentials not configured. Payment functionality will be limited.');
}

export const razorpayService = new RazorpayService(
  config.payment.razorpay_key_id,
  config.payment.razorpay_key_secret
);