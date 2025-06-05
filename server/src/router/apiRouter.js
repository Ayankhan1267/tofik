import { Router } from 'express'
import healthController from '../controller/Health/health.controller.js'
import validateRequest from '../middleware/validateRequest.js'
import authController from '../controller/Auth/auth.controller.js'
import { 
    loginSchema,
    verifyOtpSchema,
    updateProfileSchema,
    addAddressSchema
} from '../schema/auth.schema.js'
import authentication from '../middleware/authentication.js'

const router = Router()

// Health routes
router.route('/self').get(healthController.self)
router.route('/health').get(healthController.health)

// Auth routes
router.route('/auth/self').get(authController.self)
router.post('/auth/login', validateRequest(loginSchema), authController.login)
router.post('/auth/verify-otp', validateRequest(verifyOtpSchema), authController.verifyOtp)
router.post('/auth/refresh-token', authController.refreshToken)
router.post('/auth/logout', authentication,authController.logout)
router.get('/auth/me', authentication, authController.me)
router.post('/auth/update-profile', authentication, validateRequest(updateProfileSchema), authController.updateProfile)
router.post('/auth/address', authentication, validateRequest(addAddressSchema), authController.addAddress)
router.post('/auth/address/:addressId', authentication, validateRequest(addAddressSchema), authController.updateAddress)
router.delete('/auth/address/:addressId', authentication, authController.deleteAddress)

export default router
