import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import consultationSettingsModel from '../../models/consultationSettings.model.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Consultation Settings Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getSettings: async (req, res, next) => {
        try {
            let settings = await consultationSettingsModel.findOne().sort({ createdAt: -1 })

            if (!settings) {
                settings = await consultationSettingsModel.create({
                    sessionPrice: 0,
                    isFree: true
                })
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, settings)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateSessionPrice: async (req, res, next) => {
        try {
            const { sessionPrice, currency } = req.body
            const adminId = req.authenticatedUser._id

            let settings = await consultationSettingsModel.findOne().sort({ createdAt: -1 })

            if (!settings) {
                settings = await consultationSettingsModel.create({
                    sessionPrice,
                    currency: currency || 'INR',
                    isFree: sessionPrice === 0,
                    updatedBy: adminId
                })
            } else {
                settings.updatePrice(sessionPrice, adminId)
                if (currency) settings.currency = currency
                await settings.save()
            }

            httpResponse(req, res, 200, responseMessage.UPDATED, settings)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
