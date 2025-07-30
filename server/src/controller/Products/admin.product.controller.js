import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import productModel from '../../models/product.model.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SERVICE('Admin Product Management'))
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },
    createProduct: async (req, res, next) => {
        try {
            const productData = req.body

            const existingProduct = await productModel.findOne({
                slug: productData.slug
            })

            if (existingProduct) {
                return httpError(next, new Error(responseMessage.ERROR.ALREADY_EXISTS('Product with this slug')), req, 409)
            }

            const existingSkus = await productModel.find({
                'variants.sku': { $in: productData.variants?.map((v) => v.sku) || [] }
            })

            if (existingSkus.length > 0) {
                return httpError(next, new Error('SKU already exists'), req, 409)
            }

            // Validate frequentlyUsedProducts if provided
            if (productData.frequentlyUsedProducts && productData.frequentlyUsedProducts.length > 0) {
                const validProducts = await productModel.find({
                    _id: { $in: productData.frequentlyUsedProducts },
                    status: 'active'
                })
                
                if (validProducts.length !== productData.frequentlyUsedProducts.length) {
                    return httpError(next, new Error('Some frequently used products are invalid or inactive'), req, 400)
                }
            }

            const product = new productModel(productData)
            await product.save()

            httpResponse(req, res, 201, responseMessage.CREATED, product)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllProducts: async (req, res, next) => {
        try {
            const { page = 1, limit = 20, category, status, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query

            const filter = {}

            if (category) filter.category = category
            if (status) filter.status = status

            if (search) {
                filter.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { slug: { $regex: search, $options: 'i' } },
                    { 'description.short': { $regex: search, $options: 'i' } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)
            const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 }

            const products = await productModel.find(filter).sort(sortObj).skip(skip).limit(Number(limit))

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

    getProductById: async (req, res, next) => {
        try {
            const { id } = req.params

            const product = await productModel.findById(id).populate('frequentlyUsedProducts', 'name slug images variants basePrice')

            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, product)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateProduct: async (req, res, next) => {
        try {
            const { id } = req.params
            const updateData = req.body

            const product = await productModel.findById(id)

            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404)
            }

            if (updateData.slug && updateData.slug !== product.slug) {
                const existingProduct = await productModel.findOne({
                    slug: updateData.slug,
                    _id: { $ne: id }
                })

                if (existingProduct) {
                    return httpError(next, new Error(responseMessage.ERROR.ALREADY_EXISTS('Product with this slug')), req, 409)
                }
            }

            if (updateData.variants) {
                const skus = updateData.variants.map((v) => v.sku)
                const existingSkus = await productModel.find({
                    'variants.sku': { $in: skus },
                    _id: { $ne: id }
                })

                if (existingSkus.length > 0) {
                    return httpError(next, new Error('SKU already exists'), req, 409)
                }
            }

            // Validate frequentlyUsedProducts if provided
            if (updateData.frequentlyUsedProducts && updateData.frequentlyUsedProducts.length > 0) {
                const validProducts = await productModel.find({
                    _id: { $in: updateData.frequentlyUsedProducts },
                    status: 'active'
                })
                
                if (validProducts.length !== updateData.frequentlyUsedProducts.length) {
                    return httpError(next, new Error('Some frequently used products are invalid or inactive'), req, 400)
                }
            }

            Object.assign(product, updateData)
            await product.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, product)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    deleteProduct: async (req, res, next) => {
        try {
            const { id } = req.params

            const product = await productModel.findById(id)

            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404)
            }

            await productModel.findByIdAndDelete(id)

            httpResponse(req, res, 200, responseMessage.DELETED)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    bulkUpdateProducts: async (req, res, next) => {
        try {
            const { productIds, updates } = req.body

            const result = await productModel.updateMany({ _id: { $in: productIds } }, { $set: updates })

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                modified: result.modifiedCount,
                matched: result.matchedCount
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateProductStatus: async (req, res, next) => {
        try {
            const { id } = req.params
            const { status } = req.body

            const product = await productModel.findById(id)

            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404)
            }

            product.status = status
            await product.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, { status: product.status })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    updateProductStock: async (req, res, next) => {
        try {
            const { id } = req.params
            const { variantId, stock } = req.body

            const product = await productModel.findById(id)

            if (!product) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Product')), req, 404)
            }

            const variant = product.variants.id(variantId)

            if (!variant) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Variant')), req, 404)
            }

            variant.stock = stock
            await product.save()

            httpResponse(req, res, 200, responseMessage.UPDATED, {
                variantId,
                newStock: variant.stock
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getProductAnalytics: async (req, res, next) => {
        try {
            const totalProducts = await productModel.countDocuments()
            const activeProducts = await productModel.countDocuments({ status: 'active' })
            const inactiveProducts = await productModel.countDocuments({ status: 'inactive' })

            const categoryStats = await productModel.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }])

            const skinTypeStats = await productModel.aggregate([
                { $unwind: '$skinType' },
                { $group: { _id: '$skinType', count: { $sum: 1 } } },
                { $sort: { count: -1 } }
            ])

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                overview: {
                    total: totalProducts,
                    active: activeProducts,
                    inactive: inactiveProducts
                },
                categoryDistribution: categoryStats,
                skinTypeDistribution: skinTypeStats
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
