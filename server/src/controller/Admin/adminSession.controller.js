import sessionModel from '../../models/session.model.js'
import specialistModel from '../../models/specialist.model.js'
import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Admin Session Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllSessions: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, status, paymentReceived, specialistId, search } = req.query

            const filter = {}
            if (status) filter.status = status
            if (paymentReceived !== undefined) filter.paymentReceived = paymentReceived === 'true'
            if (specialistId) filter.specialist = specialistId

            const sessions = await sessionModel
                .find(filter)
                .populate('user', 'firstName lastName phoneNumber email')
                .populate('specialist', 'name email phoneNumber profilePhoto commissionPercentage')
                .populate('consultation', 'consultationNumber fullName lastName scheduledDate scheduledTime')
                .sort({ createdAt: -1 })
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .lean()

            const total = await sessionModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                sessions,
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

    getSessionById: async (req, res, next) => {
        try {
            const { id } = req.params

            const session = await sessionModel
                .findById(id)
                .populate('user', 'firstName lastName phoneNumber email')
                .populate('specialist', 'name email phoneNumber profilePhoto commissionPercentage')
                .populate('consultation', 'consultationNumber fullName lastName age scheduledDate scheduledTime description')
                .lean()

            if (!session) {
                return httpError(next, new Error('Session not found'), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, session)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    markPaymentReceived: async (req, res, next) => {
        try {
            const { id } = req.params
            const { sessionAmount, paymentMethod, paymentNotes } = req.body

            const session = await sessionModel.findById(id).populate('specialist')

            if (!session) {
                return httpError(next, new Error('Session not found'), req, 404)
            }

            if (session.paymentReceived) {
                return httpError(next, new Error('Payment already marked as received'), req, 400)
            }

            session.sessionAmount = sessionAmount
            session.paymentReceived = true
            session.paymentReceivedAt = new Date()
            session.paymentMethod = paymentMethod
            if (paymentNotes) session.paymentNotes = paymentNotes

            // Calculate specialist earning based on commission
            if (session.specialist?.commissionPercentage) {
                session.calculateEarnings(session.specialist.commissionPercentage)
            }

            await session.save()

            // Update specialist's total earnings
            if (session.specialistEarning > 0 && session.specialist) {
                const specialist = await specialistModel.findById(session.specialist._id)
                if (specialist) {
                    specialist.addEarnings(session.specialistEarning)
                    await specialist.save()
                }
            }

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                sessionId: session._id,
                sessionAmount: session.sessionAmount,
                specialistEarning: session.specialistEarning,
                platformFee: session.platformFee,
                paymentReceived: session.paymentReceived,
                paymentReceivedAt: session.paymentReceivedAt
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updatePaymentDetails: async (req, res, next) => {
        try {
            const { id } = req.params
            const { sessionAmount, paymentMethod, paymentNotes } = req.body

            const session = await sessionModel.findById(id).populate('specialist')

            if (!session) {
                return httpError(next, new Error('Session not found'), req, 404)
            }

            // Store old earning to calculate difference
            const oldEarning = session.specialistEarning || 0

            if (sessionAmount !== undefined) {
                session.sessionAmount = sessionAmount

                // Recalculate earnings if commission exists
                if (session.specialist?.commissionPercentage) {
                    session.calculateEarnings(session.specialist.commissionPercentage)
                }
            }

            if (paymentMethod) session.paymentMethod = paymentMethod
            if (paymentNotes !== undefined) session.paymentNotes = paymentNotes

            await session.save()

            // Update specialist's total earnings if amount changed and payment already received
            if (session.paymentReceived && sessionAmount !== undefined && session.specialist) {
                const earningDifference = session.specialistEarning - oldEarning

                if (earningDifference !== 0) {
                    const specialist = await specialistModel.findById(session.specialist._id)
                    if (specialist) {
                        specialist.addEarnings(earningDifference)
                        await specialist.save()
                    }
                }
            }

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                sessionId: session._id,
                sessionAmount: session.sessionAmount,
                specialistEarning: session.specialistEarning,
                platformFee: session.platformFee,
                paymentMethod: session.paymentMethod,
                paymentNotes: session.paymentNotes
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
