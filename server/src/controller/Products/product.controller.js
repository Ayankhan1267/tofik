import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import productModel from '../../models/product.model.js'
import { EProductStatus } from '../../constant/application.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Product API'))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },
    getAllProducts: async (req, res, next) => {
        try {
            const {
                page = 1,
                limit = 20,
                category,
                skinType,
                skinConcerns,
                status = EProductStatus.ACTIVE,
                minPrice,
                maxPrice,
                search,
                sortBy = 'createdAt',
                sortOrder = 'desc',
                badges
            } = req.query

            const filter = { status }

            if (category) filter.category = category
            if (skinType) filter.skinType = { $in: [skinType] }
            if (skinConcerns) filter.skinConcerns = { $in: [skinConcerns] }
            if (badges) filter.badges = { $in: [badges] }

            if (minPrice || maxPrice) {
                filter['variants.price.discounted'] = {}
                if (minPrice) filter['variants.price.discounted'].$gte = Number(minPrice)
                if (maxPrice) filter['variants.price.discounted'].$lte = Number(maxPrice)
            }

            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { 'description.short': { $regex: search, $options: 'i' } },
                    { 'description.long': { $regex: search, $options: 'i' } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)
            const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

            const products = await productModel
                .find(filter)
                .sort(sortObj)
                .skip(skip)
                .limit(Number(limit))
                .select('-faqs -howToUse -ingredients')

            const total = await productModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                products,
                pagination: {
                    current: Number(page),
                    total: Math.ceil(total / Number(limit)),
                    count: products.length,
                    totalItems: total
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getProductBySlug: async (req, res, next) => {
        try {
            const { slug } = req.params

            const product = await productModel.findOne({
                slug,
                status: EProductStatus.ACTIVE
            }).populate('frequentlyUsedProducts', 'name slug images variants basePrice description skinConcerns status')

            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404)
            }

            if (product.frequentlyUsedProducts) {
                product.frequentlyUsedProducts = product.frequentlyUsedProducts.filter(
                    product => product.status === EProductStatus.ACTIVE
                )
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, product)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getProductById: async (req, res, next) => {
        try {
            const { id } = req.params

            const product = await productModel.findById(id).populate('frequentlyUsedProducts', 'name slug images variants basePrice description skinConcerns status')

            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404)
            }

            if (product.frequentlyUsedProducts) {
                product.frequentlyUsedProducts = product.frequentlyUsedProducts.filter(
                    product => product.status === EProductStatus.ACTIVE
                )
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, product)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getProductsByCategory: async (req, res, next) => {
        try {
            const { category } = req.params
            const { page = 1, limit = 20 } = req.query

            const filter = {
                category,
                status: EProductStatus.ACTIVE
            }

            const skip = (Number(page) - 1) * Number(limit)

            const products = await productModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))
                .select('-faqs -howToUse -ingredients')

            const total = await productModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                products,
                pagination: {
                    current: Number(page),
                    total: Math.ceil(total / Number(limit)),
                    count: products.length,
                    totalItems: total
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    searchProducts: async (req, res, next) => {
        try {
            const { q, page = 1, limit = 20 } = req.query

            if (!q) {
                return httpError(next, new Error(responseMessage.VALIDATION.REQUIRED_FIELDS_MISSING), req, 400)
            }

            const filter = {
                status: EProductStatus.ACTIVE,
                $or: [
                    { name: { $regex: q, $options: 'i' } },
                    { 'description.short': { $regex: q, $options: 'i' } },
                    { keyIngredients: { $in: [new RegExp(q, 'i')] } },
                    { skinConcerns: { $in: [new RegExp(q, 'i')] } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)

            const products = await productModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))
                .select('-faqs -howToUse -ingredients')

            const total = await productModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                products,
                pagination: {
                    current: Number(page),
                    total: Math.ceil(total / Number(limit)),
                    count: products.length,
                    totalItems: total
                },
                searchQuery: q
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}