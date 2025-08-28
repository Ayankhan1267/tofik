import mongoose from 'mongoose';
import responseMessage from '../../constant/responseMessage.js';
import httpError from '../../util/httpError.js';
import httpResponse from '../../util/httpResponse.js';
import orderModel from '../../models/order.model.js';
import productModel from '../../models/product.model.js';
import ReviewModel from '../../models/review.model.js';
import { EOrderStatus } from '../../constant/application.js';

export default {
    createReview: async (req, res, next) => {
        try {
            const { productId, orderId, review, rating } = req.body;
            const user = req.authenticatedUser;

            // Only allow users to create reviews, not admin or skin-specialist
            if (user.role !== 'user') {
                return httpError(next, new Error('Only customers can create reviews'), req, 403);
            }

            // Only validate order if orderId is provided
            if (orderId) {
                const order = await orderModel.findOne({
                    _id: orderId,
                    user: user._id,
                    status: EOrderStatus.DELIVERED
                });
                if (!order) {
                    return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Order')), req, 404);
                }

                // Verify product exists in order
                const hasProduct = order.items.some((item) => item.product.toString() === productId);
                if (!hasProduct) {
                    return httpError(next, new Error(responseMessage.ERROR.INVALID('Product not found in order')), req, 400);
                }
            }

            // Check if product exists
            const product = await productModel.findById(productId);
            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404);
            }

            // Check if review already exists for this product and user
            const existingReviewQuery = { productId, user: user._id };
            if (orderId) {
                existingReviewQuery.orderId = orderId;
            }
            const existingReview = await ReviewModel.findOne(existingReviewQuery);
            if (existingReview) {
                return httpError(next, new Error(responseMessage.customMessage("You Already Give Review For Product")), req, 400);
            }

            const newReviewData = {
                productId,
                user: user._id,
                review,
                rating,
            };
            if (orderId) {
                newReviewData.orderId = orderId;
            }

            const newReview = new ReviewModel(newReviewData);
            await newReview.save();

            const responseData = {
                id: newReview._id,
                productId,
                review,
                rating,
            };
            if (orderId) {
                responseData.orderId = orderId;
            }

            httpResponse(req, res, 201, responseMessage.CREATED, responseData);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    updateReview: async (req, res, next) => {
        try {
            const { reviewId } = req.params;
            const { review, rating } = req.body;
            const user = req.authenticatedUser;

            const existingReview = await ReviewModel.findOne({ _id: reviewId, user: user._id });
            if (!existingReview) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Review')), req, 404);
            }

            if (review) existingReview.review = review;
            if (rating) existingReview.rating = rating;

            await existingReview.save();

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                id: existingReview._id,
                review: existingReview.review,
                rating: existingReview.rating,
            });
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    deleteReview: async (req, res, next) => {
        try {
            const { reviewId } = req.params;
            const user = req.authenticatedUser;

            const review = await ReviewModel.findOne({ _id: reviewId, user: user._id });
            if (!review) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Review')), req, 404);
            }

            await review.deleteOne();

            httpResponse(req, res, 200, responseMessage.DELETED);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    getUserReviews: async (req, res, next) => {
        try {
            const { page, limit, sortBy, sortOrder, productId, orderId, rating, search } = req.query;
            const user = req.authenticatedUser;

            const query = { user: user._id };
            if (productId) query.productId = productId;
            if (orderId) query.orderId = orderId;
            if (rating) query.rating = rating;
            if (search) {
                query.review = { $regex: search, $options: 'i' };
            }

            const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

            const reviews = await ReviewModel.find(query)
                .populate("user", "phoneNumber firstName lastName email image")
                .populate('productId')
                .populate({
                    path: 'orderId',
                    select: '_id orderNumber status totalAmount'
                })
                .sort(sort)
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            // Filter out orderId from response if it's null/undefined
            const filteredReviews = reviews.map(review => {
                const reviewData = { ...review };
                if (!reviewData.orderId) {
                    delete reviewData.orderId;
                }
                return reviewData;
            });

            const total = await ReviewModel.countDocuments(query);

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                reviews: filteredReviews,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            });
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    getProductReviews: async (req, res, next) => {
        try {
            const { page, limit, sortBy, sortOrder, rating, search } = req.query;
            const { productId } = req.params
            console.log("PRODUCT ", productId);

            // Verify product exists
            const product = await productModel.findById(productId);
            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404);
            }

            const query = { productId };
            if (rating) query.rating = rating;
            if (search) {
                query.review = { $regex: search, $options: 'i' };
            }

            const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

            const [reviews, total, avgRatingResult, ratingDistribution] = await Promise.all([
                ReviewModel.find(query)
                    .populate('user', 'firstName lastName email')
                    .populate('productId', 'name slug images')
                    .populate({
                        path: 'orderId',
                        select: '_id orderNumber status totalAmount'
                    })
                    .sort(sort)
                    .skip((page - 1) * limit)
                    .limit(limit)
                    .lean(),
                ReviewModel.countDocuments(query),
                ReviewModel.aggregate([
                    { $match: { productId: new mongoose.Types.ObjectId(productId) } },
                    { $group: { _id: null, averageRating: { $avg: '$rating' } } },
                ]),
                ReviewModel.aggregate([
                    { $match: { productId: new mongoose.Types.ObjectId(productId) } },
                    { $group: { _id: '$rating', count: { $sum: 1 } } },
                ]),
            ]);

            // Filter out orderId from response if it's null/undefined
            const filteredReviews = reviews.map(review => {
                const reviewData = { ...review };
                if (!reviewData.orderId) {
                    delete reviewData.orderId;
                }
                return reviewData;
            });

            const averageRating = avgRatingResult[0]?.averageRating
                ? Number(avgRatingResult[0].averageRating.toFixed(1))
                : 0;

            // Process rating distribution
            const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
            ratingDistribution.forEach(item => {
                if (item._id >= 1 && item._id <= 5) {
                    ratingCounts[item._id] = item.count;
                }
            });

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                reviews: filteredReviews,
                averageRating,
                ratingDistribution: ratingCounts,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit),
                },
            });
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },
};