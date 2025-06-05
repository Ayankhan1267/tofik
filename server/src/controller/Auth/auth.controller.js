import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import quicker from '../../util/quicker.js'
import config from '../../config/config.js'
import { EApplicationEnvironment } from '../../constant/application.js'
import userModel from '../../models/user.model.js'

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

            httpResponse(req, res, 200, responseMessage.OTP_SENT, {
                otp
            })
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
            
            const accessToken = quicker.generateToken(
                { userId: user._id },
                config.auth.jwtSecret,
                config.auth.jwtExpiresIn
            )

            const refreshToken = quicker.generateToken(
                { userId: user._id },
                config.auth.jwtRefreshSecret,
                config.auth.jwtRefreshExpiresIn
            )
            
            const deviceInfo = req.headers['user-agent'] || 'Unknown Device'
            const ipAddress = req.ip || req.connection.remoteAddress
            
            user.addRefreshToken(refreshToken, deviceInfo, ipAddress)
            user.updateLoginInfo()
            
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
            }).cookie('refreshToken', refreshToken, {
                path: config.env === EApplicationEnvironment.DEVELOPMENT ? '/v1' : '/api/v1',
                domain: DOMAIN,
                sameSite: 'strict',
                maxAge: 1000 * config.auth.jwtRefreshExpiresIn,
                httpOnly: true,
                secure: config.env !== EApplicationEnvironment.DEVELOPMENT
            })
            
            httpResponse(req, res, 200, responseMessage.AUTH.LOGIN_SUCCESS, {
                accessToken,
                refreshToken
            })
            
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    refreshToken: async (req, res, next) => {
        try {
            let refreshToken

            if (req.cookies?.refreshToken) {
                refreshToken = req.cookies.refreshToken
            }

            if (!refreshToken) {
                const authHeader = req.headers.authorization
                if (authHeader?.startsWith('Bearer ')) {
                    refreshToken = authHeader.substring(7)
                }
            }

            if (!refreshToken && req.body.refreshToken) {
                refreshToken = req.body.refreshToken
            }
            
            if (!refreshToken) {
                return httpError(next, new Error(responseMessage.AUTH.NO_TOKEN_PROVIDED), req, 401)
            }

            let decoded
            try {
                decoded = quicker.verifyToken(refreshToken, config.auth.jwtRefreshSecret)
            } catch (tokenError) {
                return httpError(next, new Error(responseMessage.AUTH.INVALID_TOKEN), req, 401)
            }

            const user = await userModel.findById(decoded.userId)

            if (!user || user.isDeleted) {
                return httpError(next, new Error(responseMessage.AUTH.USER_NOT_FOUND), req, 404)
            }

            const tokenExists = user.refreshTokens.some(rt => rt.token === refreshToken)
            if (!tokenExists) {
                return httpError(next, new Error(responseMessage.AUTH.INVALID_TOKEN), req, 401)
            }

            const newAccessToken = quicker.generateToken(
                { userId: user._id },
                config.auth.jwtSecret,
                config.auth.jwtExpiresIn
            )

            const newRefreshToken = quicker.generateToken(
                { userId: user._id },
                config.auth.jwtRefreshSecret,
                config.auth.jwtRefreshExpiresIn
            )

            user.removeRefreshToken(refreshToken)
            const deviceInfo = req.headers['user-agent'] || 'Unknown Device'
            const ipAddress = req.ip || req.connection.remoteAddress
            user.addRefreshToken(newRefreshToken, deviceInfo, ipAddress)
            await user.save()

            const DOMAIN = quicker.getDomainFromUrl(config.server.url)

            if (req.cookies?.refreshToken) {
                res.cookie('accessToken', newAccessToken, {
                    path: config.env === EApplicationEnvironment.DEVELOPMENT ? '/v1' : '/api/v1',
                    domain: DOMAIN,
                    sameSite: 'strict',
                    maxAge: 1000 * 60 * 60 * 24,
                    httpOnly: true,
                    secure: config.env !== EApplicationEnvironment.DEVELOPMENT
                }).cookie('refreshToken', newRefreshToken, {
                    path: config.env === EApplicationEnvironment.DEVELOPMENT ? '/v1' : '/api/v1',
                    domain: DOMAIN,
                    sameSite: 'strict',
                    maxAge: 1000 * config.auth.jwtRefreshExpiresIn,
                    httpOnly: true,
                    secure: config.env !== EApplicationEnvironment.DEVELOPMENT
                })
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    logout: async (req, res, next) => {
        try {
            let refreshToken

            if (req.cookies?.refreshToken) {
                refreshToken = req.cookies.refreshToken
            }

            if (!refreshToken) {
                const authHeader = req.headers.authorization
                if (authHeader?.startsWith('Bearer ')) {
                    refreshToken = authHeader.substring(7)
                }
            }

            if (!refreshToken && req.body.refreshToken) {
                refreshToken = req.body.refreshToken
            }

            const { authenticatedUser } = req

            if (authenticatedUser && refreshToken) {
                const user = await userModel.findById(authenticatedUser._id)
                if (user) {
                    user.removeRefreshToken(refreshToken)
                    await user.save()
                }
            }

            if (req.cookies?.accessToken || req.cookies?.refreshToken) {
                res.clearCookie('accessToken', {
                    path: config.env === EApplicationEnvironment.DEVELOPMENT ? '/v1' : '/api/v1'
                })
                res.clearCookie('refreshToken', {
                    path: config.env === EApplicationEnvironment.DEVELOPMENT ? '/v1' : '/api/v1'
                })
            }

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
    }
}