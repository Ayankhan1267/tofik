import responseMessage from '../../constant/responseMessage.js'
import couponModel from '../../models/coupon.model.js'
import orderModel from '../../models/order.model.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import quicker from '../../util/quicker.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Coupon'))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    addNewCoupon: async (req, res, next) => {
        try {
            const { code } = req.body

            const existingCoupon = await couponModel.findOne({ code: code.toUpperCase() })
            if (existingCoupon) {
                return httpError(next, responseMessage.ERROR.ALREADY_EXISTS('Coupon'), req, 409)
            }

            const coupon = new couponModel({
                ...req.body,
                code: code.toUpperCase()
            })

            await coupon.save()
            httpResponse(req, res, 201, responseMessage.CREATED, coupon)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllCoupons: async (req, res, next) => {
        try {
            const { page = 1, limit = 20, isActive, isVisible, discountType, search, sortBy = 'createdAt', sortOrder = 'desc', status = 'all' } = req.query

            const filter = {}

            if (isActive !== undefined) {
                filter.isActive = isActive
            }

            if (isVisible !== undefined) {
                // If isVisible filter is provided, handle it:
                // true matches true OR missing (for legacy)
                // false ONLY matches false
                if (isVisible === 'true') {
                    filter.isVisible = { $ne: false }
                } else {
                    filter.isVisible = false
                }
            }

            if (discountType) {
                filter.discountType = discountType
            }

            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { code: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ]
            }

            const currentDate = new Date()
            if (status !== 'all') {
                switch (status) {
                    case 'active':
                        filter.isActive = true
                        filter.expiryDate = { $gt: currentDate }
                        break
                    case 'expired':
                        filter.expiryDate = { $lte: currentDate }
                        break
                    case 'inactive':
                        filter.isActive = false
                        break
                }
            }

            const sortOptions = {}
            sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1

            const skip = (page - 1) * limit

            const [coupons, total] = await Promise.all([
                couponModel
                    .find(filter)
                    .sort(sortOptions)
                    .skip(skip)
                    .limit(Number(limit))
                    .populate('applicableProducts', 'name slug')
                    .populate('excludedProducts', 'name slug')
                    .populate('userRestrictions.specificUsers', 'name email'),
                couponModel.countDocuments(filter)
            ])

            const pagination = {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit),
                hasNext: page * limit < total,
                hasPrev: page > 1
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, { coupons, pagination })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getCouponById: async (req, res, next) => {
        try {
            const { id } = req.params

            const coupon = await couponModel
                .findById(id)
                .populate('applicableProducts', 'name slug price')
                .populate('excludedProducts', 'name slug price')
                .populate('userRestrictions.specificUsers', 'name email')

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, coupon)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateCoupon: async (req, res, next) => {
        try {
            const { id } = req.params
            const updateData = req.body

            if (updateData.code) {
                const existingCoupon = await couponModel.findOne({
                    code: updateData.code.toUpperCase(),
                    _id: { $ne: id }
                })
                if (existingCoupon) {
                    return httpError(next, responseMessage.ERROR.ALREADY_EXISTS('Coupon code'), req, 409)
                }
                updateData.code = updateData.code.toUpperCase()
            }

            const coupon = await couponModel
                .findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
                .populate('applicableProducts', 'name slug')
                .populate('excludedProducts', 'name slug')
                .populate('userRestrictions.specificUsers', 'name email')

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.UPDATED, coupon)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    deleteCoupon: async (req, res, next) => {
        try {
            const { id } = req.params

            const coupon = await couponModel.findByIdAndDelete(id)

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.DELETED)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAvailableCoupons: async (req, res, next) => {
        try {
            const { userId } = req.query
            const currentDate = new Date()

            const filter = {
                isActive: true,
                isVisible: { $ne: false }, // Include true and missing (legacy)
                startDate: { $lte: currentDate },
                expiryDate: { $gt: currentDate },
                $or: [
                    { usageLimit: null },
                    { $expr: { $lt: ['$usedCount', '$usageLimit'] } }
                ]
            }

            const coupons = await couponModel
                .find(filter)
                .select('name code discount discountType minimumAmount maximumDiscount description expiryDate usageLimit usedCount applicableProducts excludedProducts userRestrictions')
                .populate('applicableProducts', 'name slug images basePrice category')
                .populate('excludedProducts', 'name slug')
                .sort({ discount: -1, createdAt: -1 })
                .lean()

            let userOrderCount = 0
            if (userId) {
                userOrderCount = await orderModel.countDocuments({ user: userId, status: { $in: ['delivered', 'completed'] } })
            }

            const availableCoupons = coupons
                .filter(coupon => {
                    if (coupon.userRestrictions?.specificUsers?.length > 0) {
                        if (!userId) return false
                        const isUserAllowed = coupon.userRestrictions.specificUsers.some(
                            user => user.toString() === userId
                        )
                        if (!isUserAllowed) return false
                    }

                    if (coupon.userRestrictions?.newUsersOnly && userId && userOrderCount > 0) {
                        return false
                    }

                    return true
                })
                .map(coupon => {
                    const expiresInDays = Math.ceil((new Date(coupon.expiryDate) - currentDate) / (1000 * 60 * 60 * 24))
                    const remainingUses = coupon.usageLimit ? Math.max(0, coupon.usageLimit - coupon.usedCount) : null

                    const tags = []
                    if (coupon.userRestrictions?.newUsersOnly) {
                        tags.push('NEW_USERS_ONLY')
                    }
                    if (coupon.userRestrictions?.specificUsers?.length > 0) {
                        tags.push('EXCLUSIVE')
                    }
                    if (expiresInDays <= 3) {
                        tags.push('EXPIRING_SOON')
                    }
                    if (coupon.discount >= 50) {
                        tags.push('BIG_DISCOUNT')
                    }

                    return {
                        _id: coupon._id,
                        name: coupon.name,
                        code: coupon.code,
                        description: coupon.description,
                        discount: coupon.discount,
                        discountType: coupon.discountType,
                        displayDiscount: coupon.discountType === 'percentage'
                            ? `${coupon.discount}% OFF`
                            : `₹${coupon.discount} OFF`,
                        minimumAmount: coupon.minimumAmount,
                        maximumDiscount: coupon.maximumDiscount,
                        expiryDate: coupon.expiryDate,
                        expiresIn: expiresInDays,
                        expiresInText: expiresInDays === 1 ? 'Expires tomorrow' :
                                      expiresInDays <= 3 ? `Expires in ${expiresInDays} days` :
                                      `Valid for ${expiresInDays} days`,
                        remainingUses: remainingUses === null ? 'Unlimited' : remainingUses,
                        applicableProducts: coupon.applicableProducts || [],
                        excludedProducts: coupon.excludedProducts || [],
                        isForAllProducts: (!coupon.applicableProducts || coupon.applicableProducts.length === 0),
                        isNewUsersOnly: coupon.userRestrictions?.newUsersOnly || false,
                        isExclusive: coupon.userRestrictions?.specificUsers?.length > 0 || false,
                        tags
                    }
                })

            httpResponse(req, res, 200, responseMessage.SUCCESS, availableCoupons)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    applyCoupon: async (req, res, next) => {
        try {
            const { code, orderAmount, userId, productIds } = req.body

            // Validate coupon code format
            if (!code || typeof code !== 'string' || code.trim().length === 0) {
                return httpError(next, new Error('Please enter a valid coupon code'), req, 400)
            }

            // Find coupon with populated references
            const coupon = await couponModel
                .findOne({
                    code: code.toUpperCase(),
                    isActive: true
                })
                .populate('applicableProducts excludedProducts userRestrictions.specificUsers')

            // Check if coupon exists
            if (!coupon) {
                return httpError(next, new Error(`Coupon code "${code.toUpperCase()}" not found or inactive`), req, 404)
            }

            // Validate coupon status with detailed error messages
            if (!coupon.isActive) {
                return httpError(next, new Error('This coupon is currently inactive'), req, 400)
            }

            if (coupon.isExpired) {
                const expiryDate = new Date(coupon.expiryDate).toLocaleDateString()
                return httpError(next, new Error(`This coupon expired on ${expiryDate}`), req, 400)
            }

            if (new Date() < coupon.startDate) {
                const startDate = new Date(coupon.startDate).toLocaleDateString()
                return httpError(next, new Error(`This coupon will be valid from ${startDate}`), req, 400)
            }

            if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
                return httpError(next, new Error('This coupon has reached its usage limit and is no longer available'), req, 400)
            }

            // Validate order amount
            if (orderAmount < coupon.minimumAmount) {
                const currency = '₹' // Assuming Indian Rupees based on the context
                return httpError(next, new Error(`Minimum order amount required: ${currency}${coupon.minimumAmount}`), req, 400)
            }

            // Validate user restrictions for new users only
            if (coupon.userRestrictions?.newUsersOnly && userId) {
                const userOrderCount = await orderModel.countDocuments({ user: userId })

                if (userOrderCount > 0) {
                    return httpError(next, new Error("This coupon is exclusively for new customers who haven't placed any orders yet"), req, 400)
                }
            }

            // Validate specific user restrictions
            if (coupon.userRestrictions?.specificUsers?.length > 0 && userId) {
                const isUserAllowed = coupon.userRestrictions.specificUsers.some((user) => user._id.toString() === userId)

                if (!isUserAllowed) {
                    return httpError(
                        next,
                        new Error("This coupon is not available for your account. It's restricted to specific users only"),
                        req,
                        400
                    )
                }
            }

            // Validate applicable products
            if (coupon.applicableProducts?.length > 0 && productIds?.length > 0) {
                const hasApplicableProduct = productIds.some((productId) =>
                    coupon.applicableProducts.some((product) => product._id.toString() === productId)
                )

                if (!hasApplicableProduct) {
                    return httpError(next, new Error('This coupon can only be applied to specific products. Please check the coupon terms'), req, 400)
                }
            }

            // Validate excluded products
            if (coupon.excludedProducts?.length > 0 && productIds?.length > 0) {
                const hasExcludedProduct = productIds.some((productId) =>
                    coupon.excludedProducts.some((product) => product._id.toString() === productId)
                )
                if (hasExcludedProduct) {
                    return httpError(
                        next,
                        new Error('This coupon cannot be applied to some items in your cart. Please remove excluded products'),
                        req,
                        400
                    )
                }
            }

            // Calculate discount and final amount
            const discountAmount = coupon.calculateDiscount(orderAmount)
            const finalAmount = orderAmount - discountAmount

            const result = {
                coupon: {
                    id: coupon._id,
                    code: coupon.code,
                    name: coupon.name,
                    discountType: coupon.discountType,
                    discount: coupon.discount
                },
                orderAmount,
                discountAmount,
                finalAmount,
                savings: discountAmount
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, result)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    validateCoupon: async (req, res, next) => {
        try {
            const { code } = req.body

            const coupon = await couponModel.findOne({
                code: code.toUpperCase(),
                isActive: true
            })

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404)
            }

            const isValid = coupon.canBeUsed()
            const result = {
                isValid,
                coupon: isValid
                    ? {
                          id: coupon._id,
                          code: coupon.code,
                          name: coupon.name,
                          discountType: coupon.discountType,
                          discount: coupon.discount,
                          minimumAmount: coupon.minimumAmount,
                          maximumDiscount: coupon.maximumDiscount,
                          expiryDate: coupon.expiryDate,
                          remainingUses: coupon.remainingUses
                      }
                    : null,
                message: isValid ? 'Coupon is valid' : 'Coupon is not valid or expired'
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, result)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    bulkUpdateCoupons: async (req, res, next) => {
        try {
            const { couponIds, updates } = req.body

            const result = await couponModel.updateMany({ _id: { $in: couponIds } }, updates, { runValidators: true })

            if (result.matchedCount === 0) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupons'), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.ADMIN.BULK_UPDATE_SUCCESS(result.modifiedCount))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getCouponAnalytics: async (req, res, next) => {
        try {
            const currentDate = new Date()
            const thirtyDaysAgo = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000)

            const [totalCoupons, activeCoupons, expiredCoupons, usedCoupons, recentCoupons, topCoupons] = await Promise.all([
                couponModel.countDocuments(),
                couponModel.countDocuments({ isActive: true, expiryDate: { $gt: currentDate } }),
                couponModel.countDocuments({ expiryDate: { $lte: currentDate } }),
                couponModel.countDocuments({ usedCount: { $gt: 0 } }),
                couponModel.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
                couponModel
                    .find({ usedCount: { $gt: 0 } })
                    .sort({ usedCount: -1 })
                    .limit(10)
                    .select('name code usedCount discountType discount')
            ])

            const analytics = {
                totalCoupons,
                activeCoupons,
                expiredCoupons,
                inactiveCoupons: totalCoupons - activeCoupons - expiredCoupons,
                usedCoupons,
                unusedCoupons: totalCoupons - usedCoupons,
                recentCoupons,
                topCoupons,
                usageRate: totalCoupons > 0 ? ((usedCoupons / totalCoupons) * 100).toFixed(2) : 0
            }

            httpResponse(req, res, 200, responseMessage.ADMIN.ANALYTICS_GENERATED, analytics)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
