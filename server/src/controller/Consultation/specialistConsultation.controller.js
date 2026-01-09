import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import consultationModel from '../../models/consultation.model.js'
import specialistModel from '../../models/specialist.model.js'
import sessionModel from '../../models/session.model.js'
import skinProfileModel from '../../models/skinProfile.model.js'
import { randomBytes } from 'crypto'
import config from '../../config/config.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Specialist Consultation Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getPendingConsultations: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { page = 1, limit = 10 } = req.query

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const filter = {
                status: 'pending',
                'rejectedBy.specialist': { $ne: specialist._id }
            }

            const consultations = await consultationModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .populate('user', 'firstName lastName email phoneNumber')

            const total = await consultationModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                consultations,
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

    getMyConsultations: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { page = 1, limit = 10, status } = req.query

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const filter = { assignedSpecialist: specialist._id }
            if (status) {
                filter.status = status
            }

            const consultations = await consultationModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .populate('user', 'firstName lastName email phoneNumber')

            const total = await consultationModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                consultations,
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

    getConsultationById: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { id } = req.params

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const consultation = await consultationModel
                .findOne({
                    _id: id,
                    $or: [
                        { assignedSpecialist: specialist._id },
                        { status: 'pending', 'rejectedBy.specialist': { $ne: specialist._id } }
                    ]
                })
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('assignedSpecialist', 'name profilePhoto email phoneNumber')

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            const skinProfile = await skinProfileModel
                .findOne({ consultation: id })
                .populate('aiRecommendations.product', 'name slug images basePrice category')
                .populate('skinRoutine.morning.recommendedProduct', 'name slug images basePrice')
                .populate('skinRoutine.evening.recommendedProduct', 'name slug images basePrice')
                .populate('skinRoutine.night.recommendedProduct', 'name slug images basePrice')

            httpResponse(req, res, 200, responseMessage.SUCCESS, { consultation, skinProfile })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    acceptConsultation: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { consultationId } = req.body

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const consultation = await consultationModel.findById(consultationId)

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            if (consultation.status !== 'pending') {
                return httpError(next, new Error(responseMessage.customMessage('Consultation is not available')), req, 400)
            }

            const hasRejected = consultation.rejectedBy.some(r => r.specialist.toString() === specialist._id.toString())
            if (hasRejected) {
                return httpError(next, new Error(responseMessage.customMessage('You have already rejected this consultation')), req, 400)
            }

            // Check for existing accepted consultation at the same time
            const existingConsultation = await consultationModel.findOne({
                assignedSpecialist: specialist._id,
                status: 'accepted',
                scheduledDate: consultation.scheduledDate,
                scheduledTime: consultation.scheduledTime,
            });

            if (existingConsultation) {
                return httpError(
                    next,
                    new Error('You already have another appointment scheduled for this time.'),
                    req,
                    409 // Conflict
                );
            }

            consultation.acceptBySpecialist(specialist._id)
            await consultation.save()

            specialist.incrementPatients()
            await specialist.save()

            const sessionToken = randomBytes(32).toString('hex')
            const sessionUrl = `${config.client.url}/video-session/${consultation.user}/${sessionToken}`

            // Prepare session data
            const sessionData = {
                consultation: consultation._id,
                user: consultation.user,
                specialist: specialist._id,
                sessionToken,
                sessionUrl,
                scheduledStartTime: new Date(consultation.scheduledDate).setHours(
                    parseInt(consultation.scheduledTime.split(':')[0]),
                    parseInt(consultation.scheduledTime.split(':')[1])
                ),
                sessionAmount: consultation.payment?.amount || 0
            }

            // If consultation payment is already done (online payment), mark session as paid
            if (consultation.payment?.status === 'success' && consultation.payment?.amount > 0) {
                sessionData.paymentReceived = true
                sessionData.paymentReceivedAt = consultation.payment.paidAt || new Date()
                sessionData.paymentMethod = consultation.payment.method === 'razorpay' ? 'razorpay' : 'other'
                sessionData.paymentNotes = 'Online payment received via Razorpay'
            }

            const session = await sessionModel.create(sessionData)

            // Calculate specialist earnings if payment was received
            if (session.paymentReceived && specialist.commissionPercentage) {
                session.calculateEarnings(specialist.commissionPercentage)
                await session.save()
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, consultation)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    rejectConsultation: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { consultationId, reason } = req.body

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const consultation = await consultationModel.findById(consultationId)

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            if (consultation.status !== 'pending') {
                return httpError(next, new Error(responseMessage.customMessage('Cannot reject consultation in current status')), req, 400)
            }

            consultation.rejectBySpecialist(specialist._id, reason)
            await consultation.save()

            httpResponse(req, res, 200, responseMessage.SUCCESS, consultation)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
