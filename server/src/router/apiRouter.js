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
import { 
    createProductSchema,
    updateProductSchema,
    getProductsQuerySchema,
    productIdSchema,
    bulkUpdateProductsSchema
} from '../schema/product.schema.js'
import {
    createCouponSchema,
    updateCouponSchema,
    getCouponsQuerySchema,
    couponIdSchema,
    applyCouponSchema,
    validateCouponSchema,
    bulkUpdateCouponsSchema
} from '../schema/coupon.schema.js'
import productController from '../controller/Products/product.controller.js'
import adminProductController from '../controller/Products/admin.product.controller.js'
import couponController from '../controller/Coupons/coupon.controller.js'
import authorization from '../middleware/authorization.js'
import { EUserRole } from '../constant/application.js'

const router = Router()

router.route('/self').get(healthController.self)
router.route('/health').get(healthController.health)

router.route('/auth/self').get(authController.self)
router.post('/auth/login', validateRequest(loginSchema), authController.login)
router.post('/auth/verify-otp', validateRequest(verifyOtpSchema), authController.verifyOtp)
router.post('/auth/logout', authentication, authController.logout)
router.get('/auth/me', authentication, authController.me)
router.post('/auth/update-profile', authentication, validateRequest(updateProfileSchema), authController.updateProfile)
router.post('/auth/address', authentication, validateRequest(addAddressSchema), authController.addAddress)
router.post('/auth/address/:addressId', authentication, validateRequest(addAddressSchema), authController.updateAddress)
router.delete('/auth/address/:addressId', authentication, authController.deleteAddress)

router.get('/products/health', productController.self)
router.get('/products', validateRequest(getProductsQuerySchema, 'query'), productController.getAllProducts)
router.get('/products/search', productController.searchProducts)
router.get('/products/category/:category', productController.getProductsByCategory)
router.get('/products/slug/:slug', productController.getProductBySlug)
router.get('/products/:id', validateRequest(productIdSchema, 'params'), productController.getProductById)

router.get('/admin/products/health', adminProductController.self)
router.post('/admin/products', authentication, authorization([EUserRole.ADMIN]), validateRequest(createProductSchema), adminProductController.createProduct)
router.get('/admin/products', authentication, authorization([EUserRole.ADMIN]), validateRequest(getProductsQuerySchema, 'query'), adminProductController.getAllProducts)
router.get('/admin/products/analytics', authentication, authorization([EUserRole.ADMIN]), adminProductController.getProductAnalytics)
router.get('/admin/products/:id', authentication, authorization([EUserRole.ADMIN]), validateRequest(productIdSchema, 'params'), adminProductController.getProductById)
router.put('/admin/products/:id', authentication, authorization([EUserRole.ADMIN]), validateRequest(productIdSchema, 'params'), validateRequest(updateProductSchema), adminProductController.updateProduct)
router.delete('/admin/products/:id', authentication, authorization([EUserRole.ADMIN]), validateRequest(productIdSchema, 'params'), adminProductController.deleteProduct)
router.patch('/admin/products/bulk-update', authentication, authorization([EUserRole.ADMIN]), validateRequest(bulkUpdateProductsSchema), adminProductController.bulkUpdateProducts)
router.patch('/admin/products/:id/status', authentication, authorization([EUserRole.ADMIN]), validateRequest(productIdSchema, 'params'), adminProductController.updateProductStatus)
router.patch('/admin/products/:id/stock', authentication, authorization([EUserRole.ADMIN]), validateRequest(productIdSchema, 'params'), adminProductController.updateProductStock)

router.get('/coupons/health', couponController.self)
router.post('/coupons/apply', validateRequest(applyCouponSchema), couponController.applyCoupon)
router.post('/coupons/validate', validateRequest(validateCouponSchema), couponController.validateCoupon)

router.get('/admin/coupons/health', couponController.self)
router.post('/admin/coupons', authentication, authorization([EUserRole.ADMIN]), validateRequest(createCouponSchema), couponController.addNewCoupon)
router.get('/admin/coupons', authentication, authorization([EUserRole.ADMIN]), validateRequest(getCouponsQuerySchema, 'query'), couponController.getAllCoupons)
router.get('/admin/coupons/analytics', authentication, authorization([EUserRole.ADMIN]), couponController.getCouponAnalytics)
router.get('/admin/coupons/:id', authentication, authorization([EUserRole.ADMIN]), validateRequest(couponIdSchema, 'params'), couponController.getCouponById)
router.put('/admin/coupons/:id', authentication, authorization([EUserRole.ADMIN]), validateRequest(couponIdSchema, 'params'), validateRequest(updateCouponSchema), couponController.updateCoupon)
router.delete('/admin/coupons/:id', authentication, authorization([EUserRole.ADMIN]), validateRequest(couponIdSchema, 'params'), couponController.deleteCoupon)
router.patch('/admin/coupons/bulk-update', authentication, authorization([EUserRole.ADMIN]), validateRequest(bulkUpdateCouponsSchema), couponController.bulkUpdateCoupons)

export default router