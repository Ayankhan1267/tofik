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

            httpResponse(req, res, 200, responseMessage.OTP_SENT,{
                otp
            })

        } catch (err) {
            httpError(next, err, req, 500)
        }    
    }
}