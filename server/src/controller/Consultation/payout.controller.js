import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import payoutModel from '../../models/payout.model.js'
import specialistModel from '../../models/specialist.model.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Payout Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    createPayoutRequest: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { amount, paymentMethod, upiDetails, bankDetails } = req.body

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const availableBalance = specialist.totalEarnings - specialist.withdrawnAmount

            if (amount > availableBalance) {
                return httpError(next, new Error(responseMessage.customMessage('Insufficient balance')), req, 400)
            }

            const payout = await payoutModel.create({
                specialist: specialist._id,
                amount,
                paymentMethod,
                upiDetails,
                bankDetails
            })

            httpResponse(req, res, 201, responseMessage.CREATED, payout)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getSpecialistPayouts: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { page = 1, limit = 10, status } = req.query

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const filter = { specialist: specialist._id }
            if (status) {
                filter.status = status
            }

            const payouts = await payoutModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ requestedAt: -1 })

            const total = await payoutModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                payouts,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllPayouts: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, status, specialistId } = req.query

            const filter = {}
            if (status) {
                filter.status = status
            }
            if (specialistId) {
                filter.specialist = specialistId
            }

            const payouts = await payoutModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ requestedAt: -1 })
                .populate('specialist', 'name email phoneNumber')
                .populate('approvedBy', 'firstName lastName email')
                .populate('paidBy', 'firstName lastName email')
                .populate('rejectedBy', 'firstName lastName email')

            const total = await payoutModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                payouts,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    approvePayout: async (req, res, next) => {
        try {
            const { id } = req.params
            const adminId = req.authenticatedUser._id

            const payout = await payoutModel.findById(id)

            if (!payout) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Payout')), req, 404)
            }

            if (payout.status !== 'pending') {
                return httpError(next, new Error(responseMessage.customMessage('Payout is not pending')), req, 400)
            }

            payout.approve(adminId)
            await payout.save()

            httpResponse(req, res, 200, responseMessage.SUCCESS, payout)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    markPayoutPaid: async (req, res, next) => {
        try {
            const { id } = req.params
            const adminId = req.authenticatedUser._id
            const { transactionId } = req.body

            const payout = await payoutModel.findById(id)

            if (!payout) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Payout')), req, 404)
            }

            if (payout.status !== 'approved' && payout.status !== 'pending') {
                return httpError(next, new Error(responseMessage.customMessage('Payout is not approved')), req, 400)
            }

            payout.markPaid(adminId, transactionId)
            await payout.save()

            const specialist = await specialistModel.findById(payout.specialist)
            if (specialist) {
                specialist.addWithdrawal(payout.amount)
                await specialist.save()
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, payout)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    rejectPayout: async (req, res, next) => {
        try {
            const { id } = req.params
            const adminId = req.authenticatedUser._id
            const { reason } = req.body

            const payout = await payoutModel.findById(id)

            if (!payout) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Payout')), req, 404)
            }

            if (payout.status !== 'pending') {
                return httpError(next, new Error(responseMessage.customMessage('Payout is not pending')), req, 400)
            }

            payout.reject(adminId, reason)
            await payout.save()

            httpResponse(req, res, 200, responseMessage.SUCCESS, payout)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
