import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import specialistModel from '../../models/specialist.model.js'
import userModel from '../../models/user.model.js'
import { EUserRole } from '../../constant/application.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Specialist Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    createSpecialist: async (req, res, next) => {
        try {
            const { name, email, phoneNumber, profilePhoto, commissionPercentage } = req.body

            const existingUserByEmail = await userModel.findOne({ email })
            if (existingUserByEmail) {
                return httpError(next, new Error(responseMessage.AUTH.ALREADY_EXIST('User', email)), req, 400)
            }

            const existingUserByPhone = await userModel.findOne({ phoneNumber })
            if (existingUserByPhone) {
                return httpError(next, new Error(responseMessage.customMessage('User with this phone number already exists')), req, 400)
            }

            const existingSpecialistByEmail = await specialistModel.findOne({ email })
            if (existingSpecialistByEmail) {
                return httpError(next, new Error(responseMessage.customMessage('Specialist with this email already exists')), req, 400)
            }

            const existingSpecialistByPhone = await specialistModel.findOne({ phoneNumber })
            if (existingSpecialistByPhone) {
                return httpError(next, new Error(responseMessage.customMessage('Specialist with this phone number already exists')), req, 400)
            }

            const user = await userModel.create({
                email,
                phoneNumber,
                firstName: name.split(' ')[0],
                lastName: name.split(' ').slice(1).join(' ') || '',
                role: EUserRole.SKIN_SPECIALIST,
                isEmailVerified: true,
                isPhoneVerified: true
            })

            const specialist = await specialistModel.create({
                user: user._id,
                name,
                email,
                phoneNumber,
                profilePhoto,
                commissionPercentage
            })

            httpResponse(req, res, 201, responseMessage.CREATED, specialist)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllSpecialists: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, isActive, search } = req.query

            const filter = {}
            if (isActive !== undefined) {
                filter.isActive = isActive === 'true'
            }
            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { phoneNumber: { $regex: search, $options: 'i' } }
                ]
            }

            const specialists = await specialistModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .populate('user', 'firstName lastName email phoneNumber role')

            const total = await specialistModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                specialists,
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

    getSpecialistById: async (req, res, next) => {
        try {
            const { id } = req.params

            const specialist = await specialistModel.findById(id).populate('user', 'firstName lastName email phoneNumber role')

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, specialist)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateSpecialist: async (req, res, next) => {
        try {
            const { id } = req.params
            const updates = req.body

            const specialist = await specialistModel.findById(id)
            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            if (updates.email && updates.email !== specialist.email) {
                const existingUserByEmail = await userModel.findOne({ email: updates.email })
                if (existingUserByEmail) {
                    return httpError(next, new Error(responseMessage.customMessage('User with this email already exists')), req, 400)
                }

                const existingSpecialistByEmail = await specialistModel.findOne({ email: updates.email, _id: { $ne: id } })
                if (existingSpecialistByEmail) {
                    return httpError(next, new Error(responseMessage.customMessage('Specialist with this email already exists')), req, 400)
                }
            }

            if (updates.phoneNumber && updates.phoneNumber !== specialist.phoneNumber) {
                const existingUserByPhone = await userModel.findOne({ phoneNumber: updates.phoneNumber })
                if (existingUserByPhone) {
                    return httpError(next, new Error(responseMessage.customMessage('User with this phone number already exists')), req, 400)
                }

                const existingSpecialistByPhone = await specialistModel.findOne({ phoneNumber: updates.phoneNumber, _id: { $ne: id } })
                if (existingSpecialistByPhone) {
                    return httpError(next, new Error(responseMessage.customMessage('Specialist with this phone number already exists')), req, 400)
                }
            }

            const updatedSpecialist = await specialistModel.findByIdAndUpdate(id, updates, { new: true })

            // If the user's core details are updated, sync them with the user model
            const userUpdates = {}
            if (updates.email) userUpdates.email = updates.email
            if (updates.phoneNumber) userUpdates.phoneNumber = updates.phoneNumber
            if (updates.name) {
                userUpdates.firstName = updates.name.split(' ')[0]
                userUpdates.lastName = updates.name.split(' ').slice(1).join(' ') || ''
            }
            // Also sync the isActive status
            if (updates.isActive !== undefined) {
                userUpdates.isActive = updates.isActive
            }

            if (Object.keys(userUpdates).length > 0) {
                await userModel.findByIdAndUpdate(updatedSpecialist.user, userUpdates)
            }

            httpResponse(req, res, 200, responseMessage.UPDATED, updatedSpecialist)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    deleteSpecialist: async (req, res, next) => {
        try {
            const { id } = req.params

            const specialist = await specialistModel.findByIdAndUpdate(
                id,
                { isActive: false },
                { new: true }
            )

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            await userModel.findByIdAndUpdate(specialist.user, { isActive: false })

            httpResponse(req, res, 200, responseMessage.DELETED, specialist)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getSpecialistStats: async (req, res, next) => {
        try {
            const stats = await specialistModel.aggregate([
                {
                    $group: {
                        _id: null,
                        totalSpecialists: { $sum: 1 },
                        activeSpecialists: { $sum: { $cond: ['$isActive', 1, 0] } },
                        totalEarnings: { $sum: '$totalEarnings' },
                        totalSessions: { $sum: '$completedSessions' },
                        totalPatients: { $sum: '$totalPatients' }
                    }
                },
                {
                    $project: {
                        _id: 0
                    }
                }
            ])

            const result = stats[0] || {
                totalSpecialists: 0,
                activeSpecialists: 0,
                totalEarnings: 0,
                totalSessions: 0,
                totalPatients: 0
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, result)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getSpecialistDashboard: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const today = new Date()
            today.setHours(0, 0, 0, 0)
            const tomorrow = new Date(today)
            tomorrow.setDate(tomorrow.getDate() + 1)

            const sessionModel = (await import('../../models/session.model.js')).default
            const todaysSessions = await sessionModel.countDocuments({
                specialist: specialist._id,
                scheduledStartTime: {
                    $gte: today,
                    $lt: tomorrow
                }
            })

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                totalPatients: specialist.totalPatients,
                todaysAppointments: todaysSessions,
                completedSessions: specialist.completedSessions,
                totalEarnings: specialist.totalEarnings,
                availableBalance: specialist.availableBalance || (specialist.totalEarnings - specialist.withdrawnAmount),
                withdrawnAmount: specialist.withdrawnAmount
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
