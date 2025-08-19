import mongoose from 'mongoose'
import productModel from '../../models/product.model.js'
import httpError from '../../util/httpError.js'
import responseMessage from '../../constant/responseMessage.js'

const getLowStockAlerts = async (req, res, next) => {
    try {
        const { 
            threshold = 10, 
            page = 1, 
            limit = 50,
            sortBy = 'stock',
            sortOrder = 'asc',
            category,
            status = 'active'
        } = req.query

        const skip = (parseInt(page) - 1) * parseInt(limit)

        // Build match condition
        const matchCondition = {
            status: status,
            $or: [
                // Products with variants having low stock
                {
                    'variants': {
                        $elemMatch: {
                            stock: { $lte: parseInt(threshold) }
                        }
                    }
                },
                // Products without variants but with direct stock field (if applicable)
                {
                    variants: { $size: 0 },
                    stock: { $lte: parseInt(threshold) }
                }
            ]
        }

        if (category) {
            matchCondition.category = category
        }

        // Aggregation pipeline to get low stock products with variant details
        const pipeline = [
            { $match: matchCondition },
            {
                $addFields: {
                    lowStockVariants: {
                        $filter: {
                            input: '$variants',
                            cond: { $lte: ['$$this.stock', parseInt(threshold)] }
                        }
                    },
                    minStock: {
                        $min: '$variants.stock'
                    },
                    totalStock: {
                        $sum: '$variants.stock'
                    }
                }
            },
            {
                $match: {
                    $or: [
                        { lowStockVariants: { $ne: [] } },
                        { minStock: { $lte: parseInt(threshold) } }
                    ]
                }
            },
            {
                $project: {
                    _id: 1,
                    name: 1,
                    slug: 1,
                    category: 1,
                    images: { $slice: ['$images', 1] },
                    status: 1,
                    lowStockVariants: {
                        $map: {
                            input: '$lowStockVariants',
                            as: 'variant',
                            in: {
                                _id: '$$variant._id',
                                size: '$$variant.size',
                                stock: '$$variant.stock',
                                sku: '$$variant.sku',
                                price: '$$variant.price'
                            }
                        }
                    },
                    minStock: 1,
                    totalStock: 1,
                    variantCount: { $size: '$variants' },
                    lowStockVariantCount: { $size: '$lowStockVariants' },
                    createdAt: 1,
                    updatedAt: 1
                }
            }
        ]

        // Add sorting
        const sortField = sortBy === 'stock' ? 'minStock' : sortBy
        const sortDirection = sortOrder === 'desc' ? -1 : 1
        pipeline.push({ $sort: { [sortField]: sortDirection } })

        // Execute aggregation with pagination
        const [products, totalCount] = await Promise.all([
            productModel.aggregate([
                ...pipeline,
                { $skip: skip },
                { $limit: parseInt(limit) }
            ]),
            productModel.aggregate([
                ...pipeline,
                { $count: 'total' }
            ])
        ])

        // Get stock statistics
        const stockStats = await productModel.aggregate([
            { $match: { status: 'active' } },
            { $unwind: '$variants' },
            {
                $group: {
                    _id: null,
                    totalProducts: { $addToSet: '$_id' },
                    totalVariants: { $sum: 1 },
                    lowStockVariants: {
                        $sum: {
                            $cond: [
                                { $lte: ['$variants.stock', parseInt(threshold)] },
                                1,
                                0
                            ]
                        }
                    },
                    outOfStockVariants: {
                        $sum: {
                            $cond: [
                                { $eq: ['$variants.stock', 0] },
                                1,
                                0
                            ]
                        }
                    },
                    averageStock: { $avg: '$variants.stock' },
                    totalStock: { $sum: '$variants.stock' }
                }
            },
            {
                $project: {
                    totalProducts: { $size: '$totalProducts' },
                    totalVariants: 1,
                    lowStockVariants: 1,
                    outOfStockVariants: 1,
                    averageStock: { $round: ['$averageStock', 2] },
                    totalStock: 1,
                    lowStockPercentage: {
                        $round: [
                            {
                                $multiply: [
                                    { $divide: ['$lowStockVariants', '$totalVariants'] },
                                    100
                                ]
                            },
                            2
                        ]
                    }
                }
            }
        ])

        const total = totalCount[0]?.total || 0
        const totalPages = Math.ceil(total / parseInt(limit))

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: {
                products,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalItems: total,
                    itemsPerPage: parseInt(limit),
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                },
                statistics: stockStats[0] || {
                    totalProducts: 0,
                    totalVariants: 0,
                    lowStockVariants: 0,
                    outOfStockVariants: 0,
                    averageStock: 0,
                    totalStock: 0,
                    lowStockPercentage: 0
                },
                filters: {
                    threshold: parseInt(threshold),
                    category: category || 'all',
                    status,
                    sortBy,
                    sortOrder
                }
            }
        })
    } catch (error) {
        console.error('Low stock alerts error:', error)
        httpError(next, error, req, 500)
    }
}

const getStockSummary = async (req, res, next) => {
    try {
        const { threshold = 10 } = req.query

        const summary = await productModel.aggregate([
            { $match: { status: 'active' } },
            { $unwind: '$variants' },
            {
                $group: {
                    _id: '$category',
                    totalProducts: { $addToSet: '$_id' },
                    totalVariants: { $sum: 1 },
                    lowStockVariants: {
                        $sum: {
                            $cond: [
                                { $lte: ['$variants.stock', parseInt(threshold)] },
                                1,
                                0
                            ]
                        }
                    },
                    outOfStockVariants: {
                        $sum: {
                            $cond: [
                                { $eq: ['$variants.stock', 0] },
                                1,
                                0
                            ]
                        }
                    },
                    totalStock: { $sum: '$variants.stock' },
                    averageStock: { $avg: '$variants.stock' }
                }
            },
            {
                $project: {
                    category: '$_id',
                    totalProducts: { $size: '$totalProducts' },
                    totalVariants: 1,
                    lowStockVariants: 1,
                    outOfStockVariants: 1,
                    totalStock: 1,
                    averageStock: { $round: ['$averageStock', 2] },
                    lowStockPercentage: {
                        $round: [
                            {
                                $multiply: [
                                    { $divide: ['$lowStockVariants', '$totalVariants'] },
                                    100
                                ]
                            },
                            2
                        ]
                    }
                }
            },
            { $sort: { lowStockVariants: -1 } }
        ])

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: {
                summary,
                threshold: parseInt(threshold),
                generatedAt: new Date()
            }
        })
    } catch (error) {
        console.error('Stock summary error:', error)
        httpError(next, error, req, 500)
    }
}

export default {
    getLowStockAlerts,
    getStockSummary
}