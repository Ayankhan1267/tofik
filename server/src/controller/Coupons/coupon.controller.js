import responseMessage from "../../constant/responseMessage.js";
import couponModel from "../../models/coupon.model.js";
import httpError from "../../util/httpError.js";
import httpResponse from "../../util/httpResponse.js";
import quicker from "../../util/quicker.js";

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Coupon'));
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    addNewCoupon: async (req, res, next) => {
        try {
            const { code } = req.body;
            
            const existingCoupon = await couponModel.findOne({ code: code.toUpperCase() });
            if (existingCoupon) {
                return httpError(next, responseMessage.ERROR.ALREADY_EXISTS('Coupon'), req, 409);
            }

            const coupon = new Coupon({
                ...req.body,
                code: code.toUpperCase()
            });

            await coupon.save();
            httpResponse(req, res, 201, responseMessage.CREATED, coupon);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    getAllCoupons: async (req, res, next) => {
        try {
            const { page = 1, limit = 20, isActive, discountType, search, sortBy = 'createdAt', sortOrder = 'desc', status = 'all' } = req.query;

            const filter = {};
            
            if (isActive !== undefined) {
                filter.isActive = isActive;
            }
            
            if (discountType) {
                filter.discountType = discountType;
            }
            
            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { code: { $regex: search, $options: 'i' } },
                    { description: { $regex: search, $options: 'i' } }
                ];
            }

            const currentDate = new Date();
            if (status !== 'all') {
                switch (status) {
                    case 'active':
                        filter.isActive = true;
                        filter.expiryDate = { $gt: currentDate };
                        break;
                    case 'expired':
                        filter.expiryDate = { $lte: currentDate };
                        break;
                    case 'inactive':
                        filter.isActive = false;
                        break;
                }
            }

            const sortOptions = {};
            sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

            const skip = (page - 1) * limit;

            const [coupons, total] = await Promise.all([
                couponModel.find(filter)
                    .sort(sortOptions)
                    .skip(skip)
                    .limit(Number(limit))
                    .populate('applicableProducts', 'name slug')
                    .populate('excludedProducts', 'name slug')
                    .populate('userRestrictions.specificUsers', 'name email'),
                couponModel.countDocuments(filter)
            ]);

            const pagination = {
                page: Number(page),
                limit: Number(limit),
                total,
                pages: Math.ceil(total / limit),
                hasNext: page * limit < total,
                hasPrev: page > 1
            };

            httpResponse(req, res, 200, responseMessage.SUCCESS, { coupons, pagination });
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    getCouponById: async (req, res, next) => {
        try {
            const { id } = req.params;

            const coupon = await couponModel.findById(id)
                .populate('applicableProducts', 'name slug price')
                .populate('excludedProducts', 'name slug price')
                .populate('userRestrictions.specificUsers', 'name email');

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404);
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, coupon);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    updateCoupon: async (req, res, next) => {
        try {
            const { id } = req.params;
            const updateData = req.body;

            if (updateData.code) {
                const existingCoupon = await couponModel.findOne({ 
                    code: updateData.code.toUpperCase(),
                    _id: { $ne: id }
                });
                if (existingCoupon) {
                    return httpError(next, responseMessage.ERROR.ALREADY_EXISTS('Coupon code'), req, 409);
                }
                updateData.code = updateData.code.toUpperCase();
            }

            const coupon = await couponModel.findByIdAndUpdate(
                id,
                updateData,
                { new: true, runValidators: true }
            ).populate('applicableProducts', 'name slug')
             .populate('excludedProducts', 'name slug')
             .populate('userRestrictions.specificUsers', 'name email');

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404);
            }

            httpResponse(req, res, 200, responseMessage.UPDATED, coupon);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    deleteCoupon: async (req, res, next) => {
        try {
            const { id } = req.params;

            const coupon = await couponModel.findByIdAndDelete(id);

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404);
            }

            httpResponse(req, res, 200, responseMessage.DELETED);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    applyCoupon: async (req, res, next) => {
        try {
            const { code, orderAmount, userId, productIds } = req.body;

            const coupon = await couponModel.findOne({ 
                code: code.toUpperCase(),
                isActive: true 
            }).populate('applicableProducts excludedProducts userRestrictions.specificUsers');

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404);
            }

            if (!coupon.canBeUsed()) {
                return httpError(next, responseMessage.COMMON.ACTION_NOT_ALLOWED, req, 400);
            }

            if (orderAmount < coupon.minimumAmount) {
                return httpError(next, `Minimum order amount is ${coupon.minimumAmount}`, req, 400);
            }

            if (coupon.userRestrictions?.newUsersOnly && userId) {
                const userOrderCount = await quicker.checkUserOrderCount(userId);
                if (userOrderCount > 0) {
                    return httpError(next, responseMessage.COMMON.ACTION_NOT_ALLOWED, req, 400);
                }
            }

            if (coupon.userRestrictions?.specificUsers?.length > 0 && userId) {
                const isUserAllowed = coupon.userRestrictions.specificUsers.some(
                    user => user._id.toString() === userId
                );
                if (!isUserAllowed) {
                    return httpError(next, responseMessage.COMMON.ACTION_NOT_ALLOWED, req, 400);
                }
            }

            if (coupon.applicableProducts?.length > 0 && productIds?.length > 0) {
                const hasApplicableProduct = productIds.some(productId =>
                    coupon.applicableProducts.some(product => product._id.toString() === productId)
                );
                if (!hasApplicableProduct) {
                    return httpError(next, responseMessage.COMMON.ACTION_NOT_ALLOWED, req, 400);
                }
            }

            if (coupon.excludedProducts?.length > 0 && productIds?.length > 0) {
                const hasExcludedProduct = productIds.some(productId =>
                    coupon.excludedProducts.some(product => product._id.toString() === productId)
                );
                if (hasExcludedProduct) {
                    return httpError(next, responseMessage.COMMON.ACTION_NOT_ALLOWED, req, 400);
                }
            }

            const discountAmount = coupon.calculateDiscount(orderAmount);
            const finalAmount = orderAmount - discountAmount;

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
            };

            httpResponse(req, res, 200, responseMessage.SUCCESS, result);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    validateCoupon: async (req, res, next) => {
        try {
            const { code } = req.body;

            const coupon = await couponModel.findOne({ 
                code: code.toUpperCase(),
                isActive: true 
            });

            if (!coupon) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupon'), req, 404);
            }

            const isValid = coupon.canBeUsed();
            const result = {
                isValid,
                coupon: isValid ? {
                    id: coupon._id,
                    code: coupon.code,
                    name: coupon.name,
                    discountType: coupon.discountType,
                    discount: coupon.discount,
                    minimumAmount: coupon.minimumAmount,
                    maximumDiscount: coupon.maximumDiscount,
                    expiryDate: coupon.expiryDate,
                    remainingUses: coupon.remainingUses
                } : null,
                message: isValid ? 'Coupon is valid' : 'Coupon is not valid or expired'
            };

            httpResponse(req, res, 200, responseMessage.SUCCESS, result);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    bulkUpdateCoupons: async (req, res, next) => {
        try {
            const { couponIds, updates } = req.body;

            const result = await couponModel.updateMany(
                { _id: { $in: couponIds } },
                updates,
                { runValidators: true }
            );

            if (result.matchedCount === 0) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Coupons'), req, 404);
            }

            httpResponse(req, res, 200, responseMessage.ADMIN.BULK_UPDATE_SUCCESS(result.modifiedCount));
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    getCouponAnalytics: async (req, res, next) => {
        try {
            const currentDate = new Date();
            const thirtyDaysAgo = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);

            const [
                totalCoupons,
                activeCoupons,
                expiredCoupons,
                usedCoupons,
                recentCoupons,
                topCoupons
            ] = await Promise.all([
                couponModel.countDocuments(),
                couponModel.countDocuments({ isActive: true, expiryDate: { $gt: currentDate } }),
                couponModel.countDocuments({ expiryDate: { $lte: currentDate } }),
                couponModel.countDocuments({ usedCount: { $gt: 0 } }),
                couponModel.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
                couponModel.find({ usedCount: { $gt: 0 } })
                    .sort({ usedCount: -1 })
                    .limit(10)
                    .select('name code usedCount discountType discount')
            ]);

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
            };

            httpResponse(req, res, 200, responseMessage.ADMIN.ANALYTICS_GENERATED, analytics);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    }
};