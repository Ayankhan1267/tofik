import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import skinProfileModel from '../../models/skinProfile.model.js'
import specialistModel from '../../models/specialist.model.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Skin Profile Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getUserSkinProfile: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id

            const skinProfile = await skinProfileModel
                .findOne({ user: userId })
                .populate('skinRoutine.morning.recommendedProduct', 'name slug images basePrice')
                .populate('skinRoutine.evening.recommendedProduct', 'name slug images basePrice')
                .populate('skinRoutine.night.recommendedProduct', 'name slug images basePrice')
                .populate('aiRecommendations.product', 'name slug images basePrice')

            if (!skinProfile) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Skin Profile')), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, skinProfile)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getSkinProfileById: async (req, res, next) => {
        try {
            const { id } = req.params

            const skinProfile = await skinProfileModel
                .findById(id)
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('skinRoutine.morning.recommendedProduct', 'name slug images basePrice')
                .populate('skinRoutine.evening.recommendedProduct', 'name slug images basePrice')
                .populate('skinRoutine.night.recommendedProduct', 'name slug images basePrice')
                .populate('aiRecommendations.product', 'name slug images basePrice')

            if (!skinProfile) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Skin Profile')), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, skinProfile)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateSkinDataBySpecialist: async (req, res, next) => {
        try {
            const { id } = req.params
            const userId = req.authenticatedUser._id
            const skinData = req.body

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const skinProfile = await skinProfileModel.findById(id)

            if (!skinProfile) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Skin Profile')), req, 404)
            }

            skinProfile.updateBySpecialist(skinData, specialist._id)
            await skinProfile.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, skinProfile)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateSkinRoutine: async (req, res, next) => {
        try {
            const { id } = req.params
            const userId = req.authenticatedUser._id
            const routine = req.body

            const specialist = await specialistModel.findOne({ user: userId })

            if (!specialist) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Specialist')), req, 404)
            }

            const skinProfile = await skinProfileModel.findById(id)

            if (!skinProfile) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Skin Profile')), req, 404)
            }

            skinProfile.updateSkinRoutine(routine)
            await skinProfile.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, skinProfile)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
