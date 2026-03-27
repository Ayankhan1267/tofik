import offerModel from '../../models/offer.model.js'
import httpResponse from '../../util/httpResponse.js'
import httpError from '../../util/httpError.js'

export default {
    // GET /v1/offers/active — public, returns all currently valid offers
    getActiveOffers: async (req, res, next) => {
        try {
            const now = new Date()
            // Fetch all active offers, then filter dates in JS to handle both
            // string ("2026-03-27") and Date object formats stored by different clients
            const all = await offerModel.find({ isActive: true }).lean()
            const offers = all.filter(o => {
                if (o.startDate && new Date(o.startDate) > now) return false
                if (o.endDate && new Date(o.endDate) < now) return false
                return true
            })

            httpResponse(req, res, 200, 'Active offers', offers)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // Admin CRUD
    getAllOffers: async (req, res, next) => {
        try {
            const offers = await offerModel.find({}).sort({ createdAt: -1 }).lean()
            httpResponse(req, res, 200, 'All offers', offers)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    createOffer: async (req, res, next) => {
        try {
            const offer = new offerModel(req.body)
            await offer.save()
            httpResponse(req, res, 201, 'Offer created', offer)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateOffer: async (req, res, next) => {
        try {
            const { id } = req.params
            const offer = await offerModel.findByIdAndUpdate(id, req.body, { new: true })
            if (!offer) return httpError(next, 'Offer not found', req, 404)
            httpResponse(req, res, 200, 'Offer updated', offer)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    deleteOffer: async (req, res, next) => {
        try {
            const { id } = req.params
            await offerModel.findByIdAndDelete(id)
            httpResponse(req, res, 200, 'Offer deleted')
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },
}
