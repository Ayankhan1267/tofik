import mongoose from 'mongoose';
import responseMessage from '../../constant/responseMessage.js';
import httpError from '../../util/httpError.js';
import httpResponse from '../../util/httpResponse.js';
import ReviewModel from '../../models/review.model.js';


export default {
    getAllReviews: async (req, res, next) => {
        try {
            const { page, limit, sortBy, sortOrder, productId, orderId, userId, rating, search } = req.query;

            const query = {};
            if (productId) query.productId = productId;
            if (orderId) query.orderId = orderId;
            if (userId) query.user = userId;
            if (rating) query.rating = rating;
            if (search) {
                query.review = { $regex: search, $options: 'i' };
            }

            const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

            const reviews = await ReviewModel.find(query)
                .populate("user", "phoneNumber firstName lastName email image")
                .populate('productId')
                .populate('orderId')
                .sort(sort)
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            const total = await ReviewModel.countDocuments(query);

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                reviews,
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

    deleteReview: async (req, res, next) => {
        try {
            const { reviewId } = req.params;

            const review = await ReviewModel.findById(reviewId);
            if (!review) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Review')), req, 404);
            }

            await review.deleteOne();

            httpResponse(req, res, 200, responseMessage.DELETED);
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },
};