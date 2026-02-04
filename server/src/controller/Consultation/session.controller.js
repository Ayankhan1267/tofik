import streamClient from '../../util/stream.js';
import config from '../../config/config.js';
import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import sessionModel from '../../models/session.model.js'
import specialistModel from '../../models/specialist.model.js'
import consultationModel from '../../models/consultation.model.js'
import consultationSettingsModel from '../../models/consultationSettings.model.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Session Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getUserSessions: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { page = 1, limit = 10, status } = req.query

            const filter = { user: userId }
            if (status) {
                filter.status = status
            }

            const sessions = await sessionModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ scheduledStartTime: -1 })
                .populate('specialist', 'name profilePhoto')
                .populate('consultation', 'consultationNumber scheduledDate scheduledTime')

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

    getSpecialistSessions: async (req, res, next) => {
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

            const sessions = await sessionModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ scheduledStartTime: -1 })
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('consultation', 'consultationNumber fullName lastName age scheduledDate scheduledTime')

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

    getSessionByToken: async (req, res, next) => {
        try {
            const { sessionToken } = req.params

            const session = await sessionModel
                .findOne({ sessionToken })
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('specialist', 'name profilePhoto')
                .populate('consultation')

            if (!session) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Session')), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, session)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    joinSession: async (req, res, next) => {
        try {
            const { sessionToken } = req.params
            const userId = req.authenticatedUser._id

            const session = await sessionModel.findOne({ sessionToken })

            if (!session) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Session')), req, 404)
            }

            const specialist = await specialistModel.findOne({ user: userId })

            if (session.user.toString() === userId.toString()) {
                session.userJoin()
            } else if (specialist && session.specialist.toString() === specialist._id.toString()) {
                session.specialistJoin()
            } else {
                return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
            }

            if (!session.actualStartTime) {
                session.startSession()
            }

            await session.save()

            // Stream.io integration
            const streamToken = streamClient.createToken(userId.toString());
            const call = streamClient.video.call('default', session._id.toString());
            await call.create({ data: { created_by_id: userId.toString(), members: [{ user_id: userId.toString() }] } });

            const responseData = session.toObject();
            responseData.stream = {
                apiKey: config.stream.apiKey,
                callId: call.id,
                token: streamToken
            };

            httpResponse(req, res, 200, responseMessage.SUCCESS, responseData)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    endSession: async (req, res, next) => {
        try {
            const { id } = req.params
            const userId = req.authenticatedUser._id

            const session = await sessionModel.findById(id)

            if (!session) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Session')), req, 404)
            }

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist || session.specialist.toString() !== specialist._id.toString()) {
                return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
            }

            session.endSession()

            const settings = await consultationSettingsModel.findOne().sort({ createdAt: -1 })
            const sessionPrice = settings?.sessionPrice || 0

            session.sessionAmount = sessionPrice
            session.calculateEarnings(specialist.commissionPercentage)

            specialist.addEarnings(session.specialistEarning)
            specialist.incrementCompletedSessions()

            await session.save()
            await specialist.save()

            const consultation = await consultationModel.findById(session.consultation)
            if (consultation) {
                consultation.completeConsultation()
                await consultation.save()
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, session)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    cancelSession: async (req, res, next) => {
        try {
            const { id } = req.params
            const { reason } = req.body
            const userId = req.authenticatedUser._id

            const session = await sessionModel.findById(id)

            if (!session) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Session')), req, 404)
            }

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist || session.specialist.toString() !== specialist._id.toString()) {
                return httpError(next, new Error(responseMessage.AUTH.FORBIDDEN), req, 403)
            }
            if (session.status !== 'scheduled' && session.status !== 'in_progress') {
                return httpError(next, new Error('Session cannot be cancelled'), req, 400)
            }

            session.cancelSession(reason)
            await session.save()

            const consultation = await consultationModel.findById(session.consultation)
            if (consultation) {
                consultation.cancelConsultation(reason)
                await consultation.save()
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, session)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
