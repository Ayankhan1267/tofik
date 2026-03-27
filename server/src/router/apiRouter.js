import { Router } from 'express'
import healthController from '../controller/Health/health.controller.js'
import utilController from '../controller/Util/util.controller.js';
import { getPincodeSchema } from '../schema/pincode.schema.js';
import validateRequest from '../middleware/validateRequest.js'
import authController from '../controller/Auth/auth.controller.js'
import { loginSchema, verifyOtpSchema, updateProfileSchema, addAddressSchema } from '../schema/auth.schema.js'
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
import {
    createOrderSchema,
    verifyPaymentSchema,
    getOrdersQuerySchema,
    orderIdSchema,
    cancelOrderSchema,
    getSubscriptionsQuerySchema,
    pauseSubscriptionSchema,
    getAdminOrdersQuerySchema,
    updateOrderStatusSchema,
    updateShippingDetailsSchema,
    adminCancelOrderSchema,
    processRefundSchema,
    bulkUpdateOrdersSchema,
    getAnalyticsQuerySchema,
    getAdminSubscriptionsQuerySchema,
    getDueSubscriptionsQuerySchema,
    subscriptionIdSchema,
    trackOrderSchema
} from '../schema/order.schema.js'

import orderController from '../controller/Order/order.controller.js'
import productController from '../controller/Products/product.controller.js'
import adminProductController from '../controller/Products/admin.product.controller.js'
import couponController from '../controller/Coupons/coupon.controller.js'
import authorize, { authorization, requirePermissions } from '../middleware/authorization.js'
import { EUserRole } from '../constant/application.js'
import { EPermission } from '../constant/rolePermissions.js'
import adminOrderController from '../controller/Order/admin.order.controller.js'
import adminDashboardController from '../controller/Admin/admin.dashboard.controller.js'
import adminCustomerController from '../controller/Admin/customer-management.controller.js'
import teamController from '../controller/Admin/team.controller.js'
import uploadController from '../controller/Upload/upload.controller.js'
import { uploadFiles } from '../middleware/multerHandler.js'
import { createReviewSchema, getProductReviewsSchema, getReviewsQuerySchema, reviewIdSchema, updateReviewSchema } from '../schema/review.schema.js'
import reviewController from '../controller/Review/review.controller.js'
import adminReviewController from '../controller/Review/adminReview.controller.js'
import rocketshipwebhookController from '../controller/WebHook/rocketshipwebhook.controller.js'
import { getDashboardStatsQuerySchema, getAnalyticsStatsQuerySchema } from '../schema/dashboard.schema.js'
import lowStockController from '../controller/Admin/low-stock.controller.js'
import bannerController from '../controller/Admin/banner.controller.js'
import { getLowStockAlertsQuerySchema, getStockSummaryQuerySchema } from '../schema/lowStock.schema.js'
import { createBannerSchema, updateBannerSchema, getBannersQuerySchema, bannerIdSchema, toggleBannerStatusSchema } from '../schema/banner.schema.js'
import { createTeamMemberSchema, updateTeamMemberSchema, getTeamMembersQuerySchema, teamMemberIdSchema, roleSchema } from '../schema/team.schema.js'
import specialistController from '../controller/Consultation/specialist.controller.js'
import consultationController from '../controller/Consultation/consultation.controller.js'
import specialistConsultationController from '../controller/Consultation/specialistConsultation.controller.js'
import sessionController from '../controller/Consultation/session.controller.js'
import adminSessionController from '../controller/Admin/adminSession.controller.js'
import skinProfileController from '../controller/Consultation/skinProfile.controller.js'
import payoutController from '../controller/Consultation/payout.controller.js'
import consultationSettingsController from '../controller/Consultation/consultationSettings.controller.js'
import skinAnalysisController from '../controller/Consultation/skinAnalysis.controller.js'
import blogController from '../controller/Blog/blog.controller.js'
import categoryController from '../controller/Admin/category.controller.js'
import {
    createSpecialistSchema,
    updateSpecialistSchema,
    specialistIdSchema,
    getSpecialistsQuerySchema
} from '../schema/specialist.schema.js'
import {
    createConsultationSchema,
    acceptConsultationSchema,
    rejectConsultationSchema,
    cancelConsultationSchema,
    consultationIdSchema,
    getConsultationsQuerySchema,
    getSpecialistConsultationsQuerySchema,
    transferConsultationSchema
} from '../schema/consultation.schema.js'
import {
    updateSkinDataSchema,
    updateSkinRoutineSchema,
    skinProfileIdSchema
} from '../schema/skinProfile.schema.js'
import {
    joinSessionSchema,
    sessionIdSchema,
    getSessionsQuerySchema,
    cancelSessionSchema
} from '../schema/session.schema.js'
import {
    markPaymentReceivedSchema,
    updatePaymentDetailsSchema,
    getSessionsQuerySchema as getAdminSessionsQuerySchema
} from '../schema/adminSession.schema.js'
import {
    createPayoutRequestSchema,
    approvePayoutSchema,
    rejectPayoutSchema,
    payoutIdSchema,
    getPayoutsQuerySchema
} from '../schema/payout.schema.js'
import {
    updateSessionPriceSchema
} from '../schema/consultationSettings.schema.js'

const router = Router()

router.route('/self').get(healthController.self)
router.route('/health').get(healthController.health)
router.get('/pincode/:pincode', validateRequest(getPincodeSchema, 'params'), utilController.getPincodeDetails);
router.route('/upload-file').post(uploadFiles, uploadController.uploadFile)


router.route('/webhook/ship-rocket').get(rocketshipwebhookController.test)
router.route('/webhook/ship-rocket').post(rocketshipwebhookController.handleShiprocketWebhook)

router.route('/auth/self').get(authController.self)
router.post('/auth/login', validateRequest(loginSchema), authController.login)
router.post('/auth/verify-otp', validateRequest(verifyOtpSchema), authController.verifyOtp)
router.post('/auth/logout', authentication, authController.logout)
router.get('/auth/me', authentication, authController.me)
router.post('/auth/update-profile', authentication, validateRequest(updateProfileSchema), authController.updateProfile)
router.post('/auth/address', authentication, validateRequest(addAddressSchema), authController.addAddress)
router.post('/auth/address/:addressId', authentication, validateRequest(addAddressSchema), authController.updateAddress)
router.delete('/auth/address/:addressId', authentication, authController.deleteAddress)
router.get('/auth/notification-preferences', authentication, authController.getNotificationPreferences)
router.put('/auth/notification-preferences', authentication, authController.updateNotificationPreferences)

router.get('/products/health', productController.self)
router.get('/products', validateRequest(getProductsQuerySchema, 'query'), productController.getAllProducts)
router.get('/products/search', productController.searchProducts)
router.get('/products/category/:category', productController.getProductsByCategory)
router.get('/products/slug/:slug', productController.getProductBySlug)
router.get('/products/:id', validateRequest(productIdSchema, 'params'), productController.getProductById)

router.get('/admin/products/health', adminProductController.self)
router.post(
    '/admin/products',
    authentication,
    authorize({ permissions: [EPermission.PRODUCTS_CREATE] }),
    validateRequest(createProductSchema),
    adminProductController.createProduct
)
router.get(
    '/admin/products',
    authentication,
    authorize({ permissions: [EPermission.PRODUCTS_READ] }),
    validateRequest(getProductsQuerySchema, 'query'),
    adminProductController.getAllProducts
)
router.get('/admin/products/analytics', authentication, authorize({ permissions: [EPermission.ANALYTICS_READ] }), adminProductController.getProductAnalytics)
router.get(
    '/admin/products/:id',
    authentication,
    authorize({ permissions: [EPermission.PRODUCTS_READ] }),
    validateRequest(productIdSchema, 'params'),
    adminProductController.getProductById
)
router.put(
    '/admin/products/:id',
    authentication,
    authorize({ permissions: [EPermission.PRODUCTS_UPDATE] }),
    validateRequest(productIdSchema, 'params'),
    validateRequest(updateProductSchema),
    adminProductController.updateProduct
)
router.delete(
    '/admin/products/:id',
    authentication,
    authorize({ permissions: [EPermission.PRODUCTS_DELETE] }),
    validateRequest(productIdSchema, 'params'),
    adminProductController.deleteProduct
)
router.patch(
    '/admin/products/bulk-update',
    authentication,
    authorize({ permissions: [EPermission.PRODUCTS_UPDATE] }),
    validateRequest(bulkUpdateProductsSchema),
    adminProductController.bulkUpdateProducts
)
router.patch(
    '/admin/products/:id/status',
    authentication,
    authorize({ permissions: [EPermission.PRODUCTS_UPDATE] }),
    validateRequest(productIdSchema, 'params'),
    adminProductController.updateProductStatus
)
router.patch(
    '/admin/products/:id/stock',
    authentication,
    authorize({ permissions: [EPermission.INVENTORY_UPDATE] }),
    validateRequest(productIdSchema, 'params'),
    adminProductController.updateProductStock
)

router.get('/coupons/health', couponController.self)
router.get('/coupons/available', couponController.getAvailableCoupons)
router.post('/coupons/apply', validateRequest(applyCouponSchema), couponController.applyCoupon)
router.post('/coupons/validate', validateRequest(validateCouponSchema), couponController.validateCoupon)

router.get('/admin/coupons/health', couponController.self)
router.post('/admin/coupons', authentication, authorize({ permissions: [EPermission.COUPONS_CREATE] }), validateRequest(createCouponSchema), couponController.addNewCoupon)
router.get(
    '/admin/coupons',
    authentication,
    authorize({ permissions: [EPermission.COUPONS_READ] }),
    validateRequest(getCouponsQuerySchema, 'query'),
    couponController.getAllCoupons
)
router.get('/admin/coupons/analytics', authentication, authorize({ permissions: [EPermission.ANALYTICS_READ] }), couponController.getCouponAnalytics)
router.get(
    '/admin/coupons/:id',
    authentication,
    authorize({ permissions: [EPermission.COUPONS_READ] }),
    validateRequest(couponIdSchema, 'params'),
    couponController.getCouponById
)
router.put(
    '/admin/coupons/:id',
    authentication,
    authorize({ permissions: [EPermission.COUPONS_UPDATE] }),
    validateRequest(couponIdSchema, 'params'),
    validateRequest(updateCouponSchema),
    couponController.updateCoupon
)
router.delete(
    '/admin/coupons/:id',
    authentication,
    authorize({ permissions: [EPermission.COUPONS_DELETE] }),
    validateRequest(couponIdSchema, 'params'),
    couponController.deleteCoupon
)
router.patch(
    '/admin/coupons/bulk-update',
    authentication,
    authorize({ permissions: [EPermission.COUPONS_UPDATE] }),
    validateRequest(bulkUpdateCouponsSchema),
    couponController.bulkUpdateCoupons
)

router.get('/orders/health', orderController.self)
router.post('/orders', authentication, authorization([EUserRole.USER]), validateRequest(createOrderSchema), orderController.createOrder)
router.get(
    '/orders/:orderId/track',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(trackOrderSchema, 'params'),
    orderController.trackOrder
)
router.post(
    '/orders/verify-payment',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(verifyPaymentSchema),
    orderController.verifyPayment
)
router.get('/orders', authentication, authorization([EUserRole.USER]), validateRequest(getOrdersQuerySchema, 'query'), orderController.getUserOrders)
router.get('/orders/:id', authentication, authorization([EUserRole.USER]), validateRequest(orderIdSchema, 'params'), orderController.getOrderById)
router.patch(
    '/orders/:id/cancel',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(orderIdSchema, 'params'),
    validateRequest(cancelOrderSchema),
    orderController.cancelOrder
)

router.get(
    '/subscriptions',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(getSubscriptionsQuerySchema, 'query'),
    orderController.getSubscriptions
)
router.patch(
    '/subscriptions/:id/pause',
    authorization([EUserRole.USER]),
    authentication,
    validateRequest(orderIdSchema, 'params'),
    validateRequest(pauseSubscriptionSchema),
    orderController.pauseSubscription
)
router.patch(
    '/subscriptions/:id/resume',
    authorization([EUserRole.USER]),
    authentication,
    validateRequest(orderIdSchema, 'params'),
    orderController.resumeSubscription
)

router.get('/admin/orders/health', adminOrderController.self)
router.get(
    '/admin/orders',
    authentication,
    authorize({ permissions: [EPermission.ORDERS_READ] }),
    validateRequest(getAdminOrdersQuerySchema, 'query'),
    adminOrderController.getAllOrders
)
router.get(
    '/admin/orders/analytics',
    authentication,
    authorize({ permissions: [EPermission.ANALYTICS_READ] }),
    validateRequest(getAnalyticsQuerySchema, 'query'),
    adminOrderController.getOrderAnalytics
)
router.get(
    '/admin/orders/:id',
    authentication,
    authorize({ permissions: [EPermission.ORDERS_READ] }),
    validateRequest(orderIdSchema, 'params'),
    adminOrderController.getOrderById
)
router.patch(
    '/admin/orders/:id/status',
    authentication,
    authorize({ permissions: [EPermission.ORDERS_UPDATE] }),
    validateRequest(orderIdSchema, 'params'),
    validateRequest(updateOrderStatusSchema),
    adminOrderController.updateOrderStatus
)
router.patch(
    '/admin/orders/:id/shipping',
    authentication,
    authorize({ permissions: [EPermission.ORDERS_UPDATE] }),
    validateRequest(orderIdSchema, 'params'),
    validateRequest(updateShippingDetailsSchema),
    adminOrderController.updateShippingDetails
)
router.patch(
    '/admin/orders/:id/cancel',
    authentication,
    authorize({ permissions: [EPermission.ORDERS_UPDATE] }),
    validateRequest(orderIdSchema, 'params'),
    validateRequest(adminCancelOrderSchema),
    adminOrderController.cancelOrder
)
router.post(
    '/admin/orders/:id/refund',
    authentication,
    authorize({ permissions: [EPermission.FINANCE_REFUND] }),
    validateRequest(orderIdSchema, 'params'),
    validateRequest(processRefundSchema),
    adminOrderController.processRefund
)
router.patch(
    '/admin/orders/bulk-update',
    authentication,
    authorize({ permissions: [EPermission.ORDERS_UPDATE] }),
    validateRequest(bulkUpdateOrdersSchema),
    adminOrderController.bulkUpdateOrders
)

router.get(
    '/admin/subscriptions',
    authentication,
    authorization([EUserRole.ADMIN]),
    validateRequest(getAdminSubscriptionsQuerySchema, 'query'),
    adminOrderController.getAllSubscriptions
)
router.get(
    '/admin/subscriptions/due',
    authentication,
    authorization([EUserRole.ADMIN]),
    validateRequest(getDueSubscriptionsQuerySchema, 'query'),
    adminOrderController.getDueSubscriptions
)
router.post(
    '/admin/subscriptions/:subscriptionId/create-delivery',
    authentication,
    authorization([EUserRole.ADMIN]),
    validateRequest(subscriptionIdSchema, 'params'),
    adminOrderController.createSubscriptionDelivery
)

// Admin Dashboard Routes
router.get('/admin/dashboard/health', adminDashboardController.self)
router.get(
    '/admin/dashboard/stats',
    authentication,
    authorize({ permissions: [EPermission.DASHBOARD_READ] }),
    validateRequest(getDashboardStatsQuerySchema, 'query'),
    adminDashboardController.getDashboardStats
)
router.get(
    '/admin/dashboard/analytics',
    authentication,
    authorize({ permissions: [EPermission.ANALYTICS_READ] }),
    validateRequest(getAnalyticsStatsQuerySchema, 'query'),
    adminDashboardController.getAnalyticsStats
)

// USer Review Routes
router.post('/reviews', authentication, authorization([EUserRole.USER]), validateRequest(createReviewSchema), reviewController.createReview)
router.get(
    '/reviews',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(getReviewsQuerySchema, 'query'),
    reviewController.getUserReviews
)
router.get(
    '/reviews/product/:productId',
    validateRequest(getProductReviewsSchema, 'params'),
    validateRequest(getReviewsQuerySchema, 'query'),
    reviewController.getProductReviews
)
router.put(
    '/reviews/:reviewId',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(reviewIdSchema, 'params'),
    validateRequest(updateReviewSchema),
    reviewController.updateReview
)
router.delete(
    '/reviews/:reviewId',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(reviewIdSchema, 'params'),
    reviewController.deleteReview
)
// admin Review Routes
router.get(
    '/admin/reviews/',
    authentication,
    authorize({ permissions: [EPermission.REVIEWS_READ] }),
    validateRequest(getReviewsQuerySchema, 'query'),
    adminReviewController.getAllReviews
)
router.delete(
    '/admin/reviews/:reviewId',
    authentication,
    authorize({ permissions: [EPermission.REVIEWS_DELETE] }),
    validateRequest(reviewIdSchema, 'params'),
    adminReviewController.deleteReview
)

// Admin Customer Management Routes
router.get('/admin/customers/health', adminCustomerController.self)
router.get(
    '/admin/customers',
    authentication,
    authorize({ permissions: [EPermission.CUSTOMERS_READ] }),
    adminCustomerController.getAllCustomers
)
router.get(
    '/admin/customers/:userId',
    authentication,
    authorize({ permissions: [EPermission.CUSTOMERS_READ] }),
    adminCustomerController.getUserDetails
)
router.get(
    '/admin/customers/:userId/orders',
    authentication,
    authorize({ permissions: [EPermission.CUSTOMERS_READ] }),
    adminCustomerController.getUserOrders
)
router.get(
    '/admin/customers/:userId/reviews',
    authentication,
    authorization([EUserRole.ADMIN]),
    adminCustomerController.getReviewsByUserId
)

// Admin Low Stock Alerts Routes
router.get(
    '/admin/inventory/low-stock',
    authentication,
    authorize({ permissions: [EPermission.INVENTORY_READ] }),
    validateRequest(getLowStockAlertsQuerySchema, 'query'),
    lowStockController.getLowStockAlerts
)
router.get(
    '/admin/inventory/stock-summary',
    authentication,
    authorize({ permissions: [EPermission.INVENTORY_READ] }),
    validateRequest(getStockSummaryQuerySchema, 'query'),
    lowStockController.getStockSummary
)

// Admin Banner Management Routes
router.post(
    '/admin/banners',
    authentication,
    authorize({ permissions: [EPermission.BANNERS_CREATE] }),
    validateRequest(createBannerSchema),
    bannerController.createBanner
)
router.get(
    '/admin/banners',
    authentication,
    authorize({ permissions: [EPermission.BANNERS_READ] }),
    validateRequest(getBannersQuerySchema, 'query'),
    bannerController.getAllBanners
)
router.get(
    '/admin/banners/:id',
    authentication,
    authorize({ permissions: [EPermission.BANNERS_READ] }),
    validateRequest(bannerIdSchema, 'params'),
    bannerController.getBannerById
)
router.put(
    '/admin/banners/:id',
    authentication,
    authorization([EUserRole.ADMIN]),
    validateRequest(bannerIdSchema, 'params'),
    validateRequest(updateBannerSchema),
    bannerController.updateBanner
)
router.patch(
    '/admin/banners/:id/status',
    authentication,
    authorization([EUserRole.ADMIN]),
    validateRequest(bannerIdSchema, 'params'),
    validateRequest(toggleBannerStatusSchema),
    bannerController.toggleBannerStatus
)
router.delete(
    '/admin/banners/:id',
    authentication,
    authorization([EUserRole.ADMIN]),
    validateRequest(bannerIdSchema, 'params'),
    bannerController.deleteBanner
)

// Public Banner Route (for frontend to get active banner)
router.get('/banners/active', bannerController.getActiveBanner)

// Admin Team Management Routes
router.get('/admin/team/health', teamController.self)
router.get(
    '/admin/team',
    authentication,
    authorize({ permissions: [EPermission.TEAM_READ] }),
    validateRequest(getTeamMembersQuerySchema, 'query'),
    teamController.getAllTeamMembers
)
router.get(
    '/admin/team/roles',
    authentication,
    authorize({ permissions: [EPermission.TEAM_READ] }),
    teamController.getAllRoles
)
router.get(
    '/admin/team/roles/:role/permissions',
    authentication,
    authorize({ permissions: [EPermission.TEAM_READ] }),
    validateRequest(roleSchema, 'params'),
    teamController.getRolePermissions
)
router.get(
    '/admin/team/:id',
    authentication,
    authorize({ permissions: [EPermission.TEAM_READ] }),
    validateRequest(teamMemberIdSchema, 'params'),
    teamController.getTeamMemberById
)
router.post(
    '/admin/team',
    authentication,
    authorize({ permissions: [EPermission.TEAM_CREATE] }),
    validateRequest(createTeamMemberSchema),
    teamController.createTeamMember
)
router.put(
    '/admin/team/:id',
    authentication,
    authorize({ permissions: [EPermission.TEAM_UPDATE] }),
    validateRequest(teamMemberIdSchema, 'params'),
    validateRequest(updateTeamMemberSchema),
    teamController.updateTeamMember
)
router.delete(
    '/admin/team/:id',
    authentication,
    authorize({ permissions: [EPermission.TEAM_DELETE] }),
    validateRequest(teamMemberIdSchema, 'params'),
    teamController.deleteTeamMember
)

router.get('/admin/specialists/health', specialistController.self)
router.get(
    '/admin/specialists/stats',
    authentication,
    authorize({ permissions: [EPermission.SPECIALISTS_READ] }),
    specialistController.getSpecialistStats
)
router.post(
    '/admin/specialists',
    authentication,
    authorize({ permissions: [EPermission.SPECIALISTS_CREATE] }),
    validateRequest(createSpecialistSchema),
    specialistController.createSpecialist
)
router.get(
    '/admin/specialists',
    authentication,
    authorize({ permissions: [EPermission.SPECIALISTS_READ] }),
    validateRequest(getSpecialistsQuerySchema, 'query'),
    specialistController.getAllSpecialists
)
router.get(
    '/admin/specialists/:id',
    authentication,
    authorize({ permissions: [EPermission.SPECIALISTS_READ] }),
    validateRequest(specialistIdSchema, 'params'),
    specialistController.getSpecialistById
)
router.put(
    '/admin/specialists/:id',
    authentication,
    authorize({ permissions: [EPermission.SPECIALISTS_UPDATE] }),
    validateRequest(specialistIdSchema, 'params'),
    validateRequest(updateSpecialistSchema),
    specialistController.updateSpecialist
)
router.delete(
    '/admin/specialists/:id',
    authentication,
    authorize({ permissions: [EPermission.SPECIALISTS_DELETE] }),
    validateRequest(specialistIdSchema, 'params'),
    specialistController.deleteSpecialist
)

router.get('/consultations/health', consultationController.self)
router.post(
    '/consultations',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(createConsultationSchema),
    consultationController.createConsultation
)
router.get(
    '/consultations',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(getConsultationsQuerySchema, 'query'),
    consultationController.getUserConsultations
)
router.get(
    '/consultations/:id',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(consultationIdSchema, 'params'),
    consultationController.getConsultationById
)
router.patch(
    '/consultations/:id/cancel',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(consultationIdSchema, 'params'),
    validateRequest(cancelConsultationSchema),
    consultationController.cancelConsultation
)

router.get('/specialist/consultations/health', specialistConsultationController.self)
router.get(
    '/specialist/consultations/pending',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(getSpecialistConsultationsQuerySchema, 'query'),
    specialistConsultationController.getPendingConsultations
)
router.get(
    '/specialist/consultations/my',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(getSpecialistConsultationsQuerySchema, 'query'),
    specialistConsultationController.getMyConsultations
)
router.get(
    '/specialist/consultations/:id',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(consultationIdSchema, 'params'),
    specialistConsultationController.getConsultationById
)
router.post(
    '/specialist/consultations/accept',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(acceptConsultationSchema),
    specialistConsultationController.acceptConsultation
)
router.post(
    '/specialist/consultations/reject',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(rejectConsultationSchema),
    specialistConsultationController.rejectConsultation
)

router.get('/specialist/dashboard', authentication, authorization([EUserRole.SKIN_SPECIALIST]), specialistController.getSpecialistDashboard)

router.get('/admin/consultations/health', consultationController.self)
router.get(
    '/admin/consultations',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATIONS_READ] }),
    validateRequest(getConsultationsQuerySchema, 'query'),
    consultationController.getAllConsultations
)
router.get(
    '/admin/consultations/:id',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATIONS_READ] }),
    validateRequest(consultationIdSchema, 'params'),
    consultationController.getAdminConsultationById
)
router.patch(
    '/admin/consultations/:id/transfer',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATIONS_UPDATE] }),
    validateRequest(consultationIdSchema, 'params'),
    validateRequest(transferConsultationSchema),
    consultationController.transferConsultation
)

router.get('/sessions/health', sessionController.self)
router.get(
    '/sessions',
    authentication,
    authorization([EUserRole.USER]),
    validateRequest(getSessionsQuerySchema, 'query'),
    sessionController.getUserSessions
)
router.get(
    '/sessions/:sessionToken/join',
    authentication,
    validateRequest(joinSessionSchema, 'params'),
    sessionController.joinSession
)

router.get('/specialist/sessions/health', sessionController.self)
router.get(
    '/specialist/sessions',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(getSessionsQuerySchema, 'query'),
    sessionController.getSpecialistSessions
)
router.post(
    '/specialist/sessions/:id/end',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(sessionIdSchema, 'params'),
    sessionController.endSession
)
router.patch(
    '/specialist/sessions/:id/cancel',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(sessionIdSchema, 'params'),
    validateRequest(cancelSessionSchema),
    sessionController.cancelSession
)

router.get('/skin-profile/health', skinProfileController.self)
router.get('/skin-profile', authentication, authorization([EUserRole.USER]), skinProfileController.getUserSkinProfile)

router.get('/admin/skin-profiles', authentication, authorization([EUserRole.ADMIN]), skinProfileController.getAllSkinProfiles)

router.get('/specialist/skin-profiles/health', skinProfileController.self)
router.get(
    '/specialist/skin-profiles/:id',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(skinProfileIdSchema, 'params'),
    skinProfileController.getSkinProfileById
)
router.patch(
    '/specialist/skin-profiles/:id/skin-data',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(skinProfileIdSchema, 'params'),
    validateRequest(updateSkinDataSchema),
    skinProfileController.updateSkinDataBySpecialist
)
router.patch(
    '/specialist/skin-profiles/:id/mark-reviewed',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(skinProfileIdSchema, 'params'),
    skinProfileController.markAsReviewed
)
router.patch(
    '/specialist/skin-profiles/:id/routine',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(skinProfileIdSchema, 'params'),
    validateRequest(updateSkinRoutineSchema),
    skinProfileController.updateSkinRoutine
)

router.get('/payouts/health', payoutController.self)
router.post(
    '/specialist/payouts',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(createPayoutRequestSchema),
    payoutController.createPayoutRequest
)
router.get(
    '/specialist/payouts',
    authentication,
    authorization([EUserRole.SKIN_SPECIALIST]),
    validateRequest(getPayoutsQuerySchema, 'query'),
    payoutController.getSpecialistPayouts
)

router.get('/admin/payouts/health', payoutController.self)
router.get(
    '/admin/payouts',
    authentication,
    authorize({ permissions: [EPermission.PAYOUTS_READ] }),
    validateRequest(getPayoutsQuerySchema, 'query'),
    payoutController.getAllPayouts
)
router.patch(
    '/admin/payouts/:id/approve',
    authentication,
    authorize({ permissions: [EPermission.PAYOUTS_APPROVE] }),
    validateRequest(payoutIdSchema, 'params'),
    payoutController.approvePayout
)
router.patch(
    '/admin/payouts/:id/pay',
    authentication,
    authorize({ permissions: [EPermission.PAYOUTS_APPROVE] }),
    validateRequest(payoutIdSchema, 'params'),
    validateRequest(approvePayoutSchema),
    payoutController.markPayoutPaid
)
router.patch(
    '/admin/payouts/:id/reject',
    authentication,
    authorize({ permissions: [EPermission.PAYOUTS_REJECT] }),
    validateRequest(payoutIdSchema, 'params'),
    validateRequest(rejectPayoutSchema),
    payoutController.rejectPayout
)

router.get('/admin/sessions/health', adminSessionController.self)
router.get(
    '/admin/sessions',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATIONS_READ] }),
    validateRequest(getAdminSessionsQuerySchema, 'query'),
    adminSessionController.getAllSessions
)
router.get(
    '/admin/sessions/:id',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATIONS_READ] }),
    validateRequest(sessionIdSchema, 'params'),
    adminSessionController.getSessionById
)
router.patch(
    '/admin/sessions/:id/mark-payment',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATIONS_UPDATE] }),
    validateRequest(sessionIdSchema, 'params'),
    validateRequest(markPaymentReceivedSchema),
    adminSessionController.markPaymentReceived
)
router.patch(
    '/admin/sessions/:id/payment',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATIONS_UPDATE] }),
    validateRequest(sessionIdSchema, 'params'),
    validateRequest(updatePaymentDetailsSchema),
    adminSessionController.updatePaymentDetails
)

router.get('/consultation-settings/health', consultationSettingsController.self)
router.get('/consultation-settings', consultationSettingsController.getSettings)
router.patch(
    '/admin/consultation-settings/session-price',
    authentication,
    authorize({ permissions: [EPermission.CONSULTATION_SETTINGS_UPDATE] }),
    validateRequest(updateSessionPriceSchema),
    consultationSettingsController.updateSessionPrice
)

// Skin Analysis Routes
router.post('/skin-analysis', authentication, authorization([EUserRole.USER]), skinAnalysisController.submitAnalysis)
router.get('/skin-analysis', authentication, authorization([EUserRole.USER]), skinAnalysisController.getSkinAnalysis)
router.get('/skin-analysis/slots', authentication, authorization([EUserRole.USER]), skinAnalysisController.getAvailableSlots)
router.get('/skin-analysis/waiting', authentication, authorization([EUserRole.USER]), skinAnalysisController.waitingStatus)
router.post('/skin-analysis/consultation-order', authentication, authorization([EUserRole.USER]), skinAnalysisController.createConsultationOrder)
router.post('/skin-analysis/verify-booking', authentication, authorization([EUserRole.USER]), skinAnalysisController.verifyBookingPayment)

// Public Categories Route (for homepage)
router.get('/categories', categoryController.getCategories)

// Admin Category Management Routes
router.get('/admin/categories', authentication, authorize({ permissions: [EPermission.PRODUCTS_READ] }), categoryController.getAllCategoriesAdmin)
router.post('/admin/categories', authentication, authorize({ permissions: [EPermission.PRODUCTS_CREATE] }), categoryController.createCategory)
router.put('/admin/categories/:id', authentication, authorize({ permissions: [EPermission.PRODUCTS_UPDATE] }), categoryController.updateCategory)
router.delete('/admin/categories/:id', authentication, authorize({ permissions: [EPermission.PRODUCTS_DELETE] }), categoryController.deleteCategory)
router.patch('/admin/categories/reorder', authentication, authorize({ permissions: [EPermission.PRODUCTS_UPDATE] }), categoryController.reorderCategories)

// Blog Routes (Public)
router.get('/blogs', blogController.getBlogs)
router.get('/blogs/:slug', blogController.getBlogBySlug)

// Blog Routes (Admin)
router.post('/admin/blogs', authentication, authorization([EUserRole.ADMIN]), blogController.createBlog)
router.get('/admin/blogs', authentication, authorization([EUserRole.ADMIN]), blogController.getBlogsAdmin)
router.put('/admin/blogs/:id', authentication, authorization([EUserRole.ADMIN]), blogController.updateBlog)
router.delete('/admin/blogs/:id', authentication, authorization([EUserRole.ADMIN]), blogController.deleteBlog)

// ── Offers ───────────────────────────────────────────────────────────
import offerController from '../controller/Offer/offer.controller.js'
router.get('/offers/active', offerController.getActiveOffers)
router.get('/admin/offers', authentication, offerController.getAllOffers)
router.post('/admin/offers', authentication, offerController.createOffer)
router.put('/admin/offers/:id', authentication, offerController.updateOffer)
router.delete('/admin/offers/:id', authentication, offerController.deleteOffer)

export default router
