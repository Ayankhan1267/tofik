import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import quicker from '../../util/quicker.js'
import config from '../../config/config.js'
import { EApplicationEnvironment } from '../../constant/application.js'
import userModel from '../../models/user.model.js'
import jwt from 'jsonwebtoken'

const validatePhoneNumber = (phoneNumber) => {
    if (!phoneNumber) return { isValid: false, message: 'Phone number is required' }
    if (typeof phoneNumber !== 'string') return { isValid: false, message: 'Phone number must be a string' }
    if (!/^\+?[1-9]\d{1,14}$/.test(phoneNumber.trim())) {
        return { isValid: false, message: responseMessage.AUTH.INVALID_PHONE_NUMBER }
    }
    return { isValid: true }
}

const validateOTP = (otp) => {
    if (!otp) return { isValid: false, message: 'OTP is required' }
    if (typeof otp !== 'string') return { isValid: false, message: responseMessage.AUTH.INVALID_OTP }
    if (otp.length !== 6) return { isValid: false, message: responseMessage.AUTH.INVALID_OTP }
    if (!/^\d+$/.test(otp)) return { isValid: false, message: responseMessage.AUTH.INVALID_OTP }
    return { isValid: true }
}

const validateEmail = (email) => {
    if (!email) return { isValid: true } // Email is optional
    if (typeof email !== 'string') return { isValid: false, message: 'Email must be a string' }
    if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email.toLowerCase())) {
        return { isValid: false, message: responseMessage.VALIDATION.INVALID_EMAIL }
    }
    return { isValid: true }
}

const validateName = (name, fieldName) => {
    if (!name) return { isValid: true } // Names are optional
    if (typeof name !== 'string') return { isValid: false, message: `${fieldName} must be a string` }
    if (name.trim().length > 50) return { isValid: false, message: `${fieldName} cannot exceed 50 characters` }
    return { isValid: true }
}

const generateTokens = (userId) => {
    const accessToken = jwt.sign({ userId }, config.JWT_ACCESS_SECRET, { expiresIn: config.JWT_ACCESS_EXPIRY || '15m' })

    const refreshToken = jwt.sign({ userId }, config.JWT_REFRESH_SECRET, { expiresIn: config.JWT_REFRESH_EXPIRY || '7d' })

    return { accessToken, refreshToken }
}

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
            const phoneValidation = validatePhoneNumber(phoneNumber)
            if (!phoneValidation.isValid) {
                return httpError(next, phoneValidation.message, req, 400)
            }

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

            const phoneValidation = validatePhoneNumber(phoneNumber)
            if (!phoneValidation.isValid) {
                return httpError(next, phoneValidation.message, req, 400)
            }

            const otpValidation = validateOTP(otp)
            if (!otpValidation.isValid) {
                return httpError(next, otpValidation.message, req, 400)
            }

            const user = await userModel.findOne({ phoneNumber: phoneNumber.trim(), isDeleted: false })
            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            const verificationResult = user.verifyOTP(otp)
            if (!verificationResult.success) {
                return httpError(next, verificationResult.message, req, 400)
            }

            user.updateLoginInfo()

            const { accessToken, refreshToken } = generateTokens(user._id)

            const deviceInfo = req.get('User-Agent') || 'Unknown Device'
            const ipAddress = req.ip || req.connection.remoteAddress
            user.addRefreshToken(refreshToken, deviceInfo, ipAddress)

            await user.save()

            httpResponse(req, res, 200, responseMessage.AUTH.LOGIN_SUCCESS, {
                accessToken,
                refreshToken
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateProfile: async (req, res, next) => {
        try {
            const userId = req.user._id
            const { firstName, lastName, email, image } = req.body

            const validations = [validateName(firstName, 'First name'), validateName(lastName, 'Last name'), validateEmail(email)]

            for (const validation of validations) {
                if (!validation.isValid) {
                    return httpError(next, validation.message, req, 400)
                }
            }

            if (email) {
                const existingUser = await userModel.findOne({
                    email: email.toLowerCase().trim(),
                    _id: { $ne: userId },
                    isDeleted: false
                })
                if (existingUser) {
                    return httpError(next, responseMessage.AUTH.ALREADY_EXIST('Email', email), req, 400)
                }
            }

            const updateData = {}
            if (firstName !== undefined) updateData.firstName = firstName.trim()
            if (lastName !== undefined) updateData.lastName = lastName.trim()
            if (email !== undefined) {
                updateData.email = email.toLowerCase().trim()
                updateData.isEmailVerified = false
            }
            if (image !== undefined) updateData.image = image.trim()

            const user = await userModel.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true })

            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            httpResponse(req, res, 200, responseMessage.UPDATED)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    addAddress: async (req, res, next) => {
        try {
            const userId = req.user._id
            const {addressData} = req.body

            const user = await userModel.findById(userId)
            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            user.addAddress(addressData)
            await user.save()

            httpResponse(req, res, 201, responseMessage.CREATED)
        } catch (err) {
           
            httpError(next, err, req, 500)
        }
    },

    updateAddress: async (req, res, next) => {
        try {
            const { addressId } = req.params
            const userId = req.user._id

            const user = await userModel.findById(userId)
            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            const address = user.addresses.id(addressId)
            if (!address) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Address'), req, 404)
            }

            Object.keys(req.body).forEach((key) => {
                if (req.body[key] !== undefined) {
                    address[key] = req.body[key]
                }
            })

            if (req.body.isDefault) {
                user.addresses.forEach((addr) => {
                    if (addr._id.toString() !== addressId) {
                        addr.isDefault = false
                    }
                })
            }

            await user.save()

            httpResponse(req, res, 200, responseMessage.UPDATED)
        } catch (err) {
           
            httpError(next, err, req, 500)
        }
    },

    deleteAddress: async (req, res, next) => {
        try {
            const { addressId } = req.params
            const userId = req.user._id

            const user = await userModel.findById(userId)
            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            const address = user.addresses.id(addressId)
            if (!address) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Address'), req, 404)
            }

            const wasDefault = address.isDefault
            address.deleteOne()

            if (wasDefault && user.addresses.length > 0) {
                user.addresses[0].isDefault = true
            }

            await user.save()

            httpResponse(req, res, 200, responseMessage.DELETED, {
                user: user.toJSON()
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    setDefaultAddress: async (req, res, next) => {
        try {
            const { addressId } = req.params
            const userId = req.user._id

            const user = await userModel.findById(userId)
            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            const address = user.addresses.id(addressId)
            if (!address) {
                return httpError(next, responseMessage.ERROR.NOT_FOUND('Address'), req, 404)
            }

            user.addresses.forEach((addr) => {
                addr.isDefault = false
            })

            address.isDefault = true
            await user.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                user: user.toJSON()
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getProfile: async (req, res, next) => {
        try {
            const userId = req.user._id
            const user = await userModel.findById(userId)

            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                user: user.toJSON()
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    refreshToken: async (req, res, next) => {
        try {
            const { refreshToken } = req.body

            if (!refreshToken) {
                return httpError(next, 'Refresh token is required', req, 400)
            }

            const decoded = jwt.verify(refreshToken, config.JWT_REFRESH_SECRET)

            const user = await userModel.findOne({
                _id: decoded.userId,
                'refreshTokens.token': refreshToken,
                isDeleted: false
            })

            if (!user) {
                return httpError(next, responseMessage.AUTH.INVALID_TOKEN, req, 401)
            }

            const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id)

            user.removeRefreshToken(refreshToken)
            const deviceInfo = req.get('User-Agent') || 'Unknown Device'
            const ipAddress = req.ip || req.connection.remoteAddress
            user.addRefreshToken(newRefreshToken, deviceInfo, ipAddress)

            await user.save()

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                tokens: {
                    accessToken,
                    refreshToken: newRefreshToken
                }
            })
        } catch (err) {
            if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
                return httpError(next, responseMessage.AUTH.INVALID_TOKEN, req, 401)
            }
            httpError(next, err, req, 500)
        }
    },

    logout: async (req, res, next) => {
        try {
            const { refreshToken } = req.body
            const userId = req.user._id

            const user = await userModel.findById(userId)
            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            if (refreshToken) {
                user.removeRefreshToken(refreshToken)
                await user.save()
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    logoutAll: async (req, res, next) => {
        try {
            const userId = req.user._id

            const user = await userModel.findById(userId)
            if (!user) {
                return httpError(next, responseMessage.AUTH.USER_NOT_FOUND, req, 404)
            }

            user.refreshTokens = []
            await user.save()

            httpResponse(req, res, 200, responseMessage.SUCCESS)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
