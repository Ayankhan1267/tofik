import { RazorpayService } from '../service/razorpay.js';
import config from './config.js';


export const razorpayService = new RazorpayService(
  config.payment.razorpay_key_id,
  config.payment.razorpay_key_secret
);