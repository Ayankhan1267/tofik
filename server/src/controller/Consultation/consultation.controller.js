import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import consultationModel from '../../models/consultation.model.js'
import skinProfileModel from '../../models/skinProfile.model.js'
import consultationSettingsModel from '../../models/consultationSettings.model.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Consultation Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    createConsultation: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { fullName, lastName, age, address, description, scheduledDate, scheduledTime, images } = req.body

            const existingConsultation = await consultationModel.findOne({
                user: userId,
                status: { $in: ['pending', 'accepted'] }
            })

            if (existingConsultation) {
                return httpError(
                    next,
                    new Error(responseMessage.customMessage('You already have an active consultation. Please cancel it first or wait until it is completed.')),
                    req,
                    400
                )
            }

            const settings = await consultationSettingsModel.findOne().sort({ createdAt: -1 })
            const sessionPrice = settings?.sessionPrice || 0

            const consultation = await consultationModel.create({
                user: userId,
                fullName,
                lastName,
                age,
                address,
                description,
                scheduledDate,
                scheduledTime,
                images,
                payment: {
                    amount: sessionPrice,
                    status: 'success'
                }
            })

            httpResponse(req, res, 201, responseMessage.CREATED, consultation)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getUserConsultations: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { page = 1, limit = 10, status } = req.query

            const filter = { user: userId }
            if (status) {
                filter.status = status
            }

            const consultations = await consultationModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .populate('assignedSpecialist', 'name profilePhoto')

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
            const { id } = req.params
            const userId = req.authenticatedUser._id

            const consultation = await consultationModel
                .findOne({ _id: id, user: userId })
                .populate('assignedSpecialist', 'name profilePhoto email phoneNumber')

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            const skinProfile = await skinProfileModel.findOne({ consultation: id }).populate('aiRecommendations.product', 'name slug images')

            httpResponse(req, res, 200, responseMessage.SUCCESS, { consultation, skinProfile })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    cancelConsultation: async (req, res, next) => {
        try {
            const { id } = req.params
            const userId = req.authenticatedUser._id
            const { reason } = req.body

            const consultation = await consultationModel.findOne({ _id: id, user: userId })

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            if (consultation.status !== 'pending' && consultation.status !== 'accepted') {
                return httpError(next, new Error(responseMessage.customMessage('Cannot cancel consultation in current status')), req, 400)
            }

            consultation.cancelConsultation(reason)
            await consultation.save()

            httpResponse(req, res, 200, responseMessage.SUCCESS, consultation)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllConsultations: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, status, search } = req.query

            const filter = {}
            if (status) {
                filter.status = status
            }
            if (search) {
                filter.$or = [
                    { fullName: { $regex: search, $options: 'i' } },
                    { lastName: { $regex: search, $options: 'i' } },
                    { consultationNumber: { $regex: search, $options: 'i' } }
                ]
            }

            const consultations = await consultationModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('assignedSpecialist', 'name profilePhoto')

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
    }
}
