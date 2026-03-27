import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import quicker from '../../util/quicker.js'
import config from '../../config/config.js'
import { EApplicationEnvironment } from '../../constant/application.js'
import userModel from '../../models/user.model.js'
import sendOtp from '../../service/otpService.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Authentication'))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    login: async (req, res, next) => {
        try {
            const { phoneNumber } = req.body

            let user = await userModel.findOne({ phoneNumber, isDeleted: false })
            if (!user) {
                user = new userModel({
                    phoneNumber,
                    isPhoneVerified: false
                })
            }

            const otp = user.generateOTP()
            await user.save()


            const otpSend = config.env !== EApplicationEnvironment.PRODUCTION ? {
                success: true,
                otp,
            } : await sendOtp(otp, phoneNumber)

            httpResponse(req, res, 200, responseMessage.AUTH.OTP_SENT, otpSend)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    verifyOtp: async (req, res, next) => {
        try {
            const { phoneNumber, otp } = req.body

            const user = await userModel.findOne({ phoneNumber, isDeleted: false })

            if (!user) {
                return httpError(next, new Error(responseMessage.AUTH.NOT_FOUND('User')), req, 404)
            }

            const otpVerification = user.verifyOTP(otp)

            if (!otpVerification.success) {
                await user.save()
                return httpError(next, new Error(otpVerification.message), req, 400)
            }
            user.isActive = true
            await user.save()
            const accessToken = quicker.generateToken(
                { userId: user._id },
                config.auth.jwtSecret,
                config.auth.jwtExpiresIn
            )

            user.otp = undefined
            await user.save()

            const DOMAIN = quicker.getDomainFromUrl(config.server.url)

            res.cookie('accessToken', accessToken, {
                path: config.env === EApplicationEnvironment.DEVELOPMENT ? '/v1' : '/api/v1',
                domain: DOMAIN,
                sameSite: 'strict',
                maxAge: 1000 * 60 * 60 * 24,
                httpOnly: true,
                secure: config.env !== EApplicationEnvironment.DEVELOPMENT
            })

            httpResponse(req, res, 200, responseMessage.AUTH.LOGIN_SUCCESS, {
                accessToken
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    logout: async (req, res, next) => {
        try {

            let accessToken
            const { cookies } = req
            if (cookies?.accessToken) {
                accessToken = cookies.accessToken
            }

            const authHeader = req.headers.authorization
            if (!accessToken && authHeader?.startsWith('Bearer ')) {
                accessToken = authHeader.substring(7)
            }

            const { userId } = quicker.verifyToken(accessToken, config.auth.jwtSecret)
            const user = await userModel.findById(userId)
            if (!user) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('user')), req, 404)
            }

            user.isActive = false
            await user.save()

            const DOMAIN = quicker.getDomainFromUrl(config.server.url)

            res.clearCookie('accessToken', {
                path: EApplicationEnvironment.DEVELOPMENT ? '/v1' : '/api/v1',
                domain: DOMAIN,
                sameSite: 'strict',
                httpOnly: true,
                secure: config.env !== EApplicationEnvironment.DEVELOPMENT
            })

            httpResponse(req, res, 200, responseMessage.SUCCESS)

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    me: async (req, res, next) => {
        try {
            const { authenticatedUser } = req
            httpResponse(req, res, 200, responseMessage.SUCCESS, authenticatedUser)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateProfile: async (req, res, next) => {
        try {
            const { authenticatedUser } = req
            const { firstName, lastName, email } = req.body

            if (email && email !== authenticatedUser.email) {
                const existingUser = await userModel.findOne({
                    email,
                    _id: { $ne: authenticatedUser._id },
                    isDeleted: false
                })
                if (existingUser) {
                    return httpError(next, new Error(responseMessage.AUTH.ALREADY_EXIST('User', email)), req, 409)
                }
            }

            if (firstName !== undefined) authenticatedUser.firstName = firstName
            if (lastName !== undefined) authenticatedUser.lastName = lastName
            if (email !== undefined) {
                authenticatedUser.email = email
                authenticatedUser.isEmailVerified = false
            }

            await authenticatedUser.save()

            httpResponse(req, res, 200, responseMessage.UPDATED)

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    addAddress: async (req, res, next) => {
        try {
            const { authenticatedUser } = req
            const addressData = req.body

            authenticatedUser.addAddress(addressData)
            await authenticatedUser.save()

            httpResponse(req, res, 200, responseMessage.CREATED)

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateAddress: async (req, res, next) => {
        try {
            const { authenticatedUser } = req
            const { addressId } = req.params
            const updateData = req.body

            const address = authenticatedUser.addresses.id(addressId)
            if (!address) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Address')), req, 404)
            }

            Object.assign(address, updateData)

            if (updateData.isDefault) {
                authenticatedUser.addresses.forEach(addr => {
                    if (addr._id.toString() !== addressId) {
                        addr.isDefault = false
                    }
                })
            }

            await authenticatedUser.save()

            httpResponse(req, res, 200, responseMessage.UPDATED)

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    deleteAddress: async (req, res, next) => {
        try {
            const { authenticatedUser } = req
            const { addressId } = req.params

            const address = authenticatedUser.addresses.id(addressId)
            if (!address) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Address')), req, 404)
            }

            const wasDefault = address.isDefault
            address.deleteOne()

            if (wasDefault && authenticatedUser.addresses.length > 0) {
                authenticatedUser.addresses[0].isDefault = true
            }

            await authenticatedUser.save()

            httpResponse(req, res, 200, responseMessage.DELETED)

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getNotificationPreferences: async (req, res, next) => {
        try {
            const { authenticatedUser } = req
            const prefs = authenticatedUser.notificationPreferences || {}
            httpResponse(req, res, 200, responseMessage.SUCCESS, { notificationPreferences: prefs })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateNotificationPreferences: async (req, res, next) => {
        try {
            const { authenticatedUser } = req
            const allowed = ['skinRoutineReminders', 'orderUpdates', 'appointmentReminders', 'productRecommendations', 'cartReminders', 'promotionalOffers']
            if (!authenticatedUser.notificationPreferences) {
                authenticatedUser.notificationPreferences = {}
            }
            for (const key of allowed) {
                if (key in req.body) {
                    authenticatedUser.notificationPreferences[key] = Boolean(req.body[key])
                }
            }
            authenticatedUser.markModified('notificationPreferences')
            await authenticatedUser.save()
            httpResponse(req, res, 200, responseMessage.UPDATED)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}