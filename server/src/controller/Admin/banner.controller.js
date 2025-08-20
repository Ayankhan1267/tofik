import mongoose from 'mongoose'
import bannerModel from '../../models/banner.model.js'
import httpError from '../../util/httpError.js'
import responseMessage from '../../constant/responseMessage.js'

const createBanner = async (req, res, next) => {
    try {
        const {
            title,
            description,
            image,
            link,
            isActive = false,
            displayOrder = 0,
            startDate,
            endDate
        } = req.body

        const userId = req.authenticatedUser?.id || req.authenticatedUser?._id

        if (!userId) {
            return httpError(next, 'User not authenticated', req, 401)
        }

        const bannerData = {
            title,
            description,
            image,
            link,
            isActive,
            displayOrder,
            createdBy: userId,
            updatedBy: userId
        }

        if (startDate) bannerData.startDate = new Date(startDate)
        if (endDate) bannerData.endDate = new Date(endDate)

        const banner = new bannerModel(bannerData)
        await banner.save()

        res.status(201).json({
            success: true,
            message: 'Banner created successfully',
            data: banner
        })
    } catch (error) {
        console.error('Create banner error:', error)
        httpError(next, error, req, 500)
    }
}

const getAllBanners = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            isActive,
            sortBy = 'displayOrder',
            sortOrder = 'asc'
        } = req.query

        const skip = (parseInt(page) - 1) * parseInt(limit)
        const matchCondition = {}

        if (isActive !== undefined && isActive !== 'all') {
            matchCondition.isActive = isActive === 'true'
        }

        const sortDirection = sortOrder === 'desc' ? -1 : 1
        const sortOptions = { [sortBy]: sortDirection }

        const [banners, totalCount] = await Promise.all([
            bannerModel
                .find(matchCondition)
                .populate('createdBy', 'firstName lastName email')
                .populate('updatedBy', 'firstName lastName email')
                .sort(sortOptions)
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            bannerModel.countDocuments(matchCondition)
        ])

        const totalPages = Math.ceil(totalCount / parseInt(limit))

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: {
                banners,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages,
                    totalItems: totalCount,
                    itemsPerPage: parseInt(limit),
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            }
        })
    } catch (error) {
        console.error('Get banners error:', error)
        httpError(next, error, req, 500)
    }
}

const getBannerById = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return httpError(next, 'Invalid banner ID', req, 400)
        }

        const banner = await bannerModel
            .findById(id)
            .populate('createdBy', 'firstName lastName email')
            .populate('updatedBy', 'firstName lastName email')
            .lean()

        if (!banner) {
            return httpError(next, 'Banner not found', req, 404)
        }

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: banner
        })
    } catch (error) {
        console.error('Get banner error:', error)
        httpError(next, error, req, 500)
    }
}

const updateBanner = async (req, res, next) => {
    try {
        const { id } = req.params
        const updateData = req.body
        const userId = req.authenticatedUser?.id || req.authenticatedUser?._id

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return httpError(next, 'Invalid banner ID', req, 400)
        }

        if (!userId) {
            return httpError(next, 'User not authenticated', req, 401)
        }

        // Add updatedBy field
        updateData.updatedBy = userId

        // Handle date fields
        if (updateData.startDate) {
            updateData.startDate = new Date(updateData.startDate)
        }
        if (updateData.endDate) {
            updateData.endDate = new Date(updateData.endDate)
        }

        const banner = await bannerModel.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).populate('createdBy updatedBy', 'firstName lastName email')

        if (!banner) {
            return httpError(next, 'Banner not found', req, 404)
        }

        res.status(200).json({
            success: true,
            message: 'Banner updated successfully',
            data: banner
        })
    } catch (error) {
        console.error('Update banner error:', error)
        httpError(next, error, req, 500)
    }
}

const toggleBannerStatus = async (req, res, next) => {
    try {
        const { id } = req.params
        const { isActive } = req.body
        const userId = req.authenticatedUser?.id || req.authenticatedUser?._id

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return httpError(next, 'Invalid banner ID', req, 400)
        }

        if (!userId) {
            return httpError(next, 'User not authenticated', req, 401)
        }

        if (typeof isActive !== 'boolean') {
            return httpError(next, 'isActive must be a boolean value', req, 400)
        }

        const banner = await bannerModel.findByIdAndUpdate(
            id,
            {
                isActive,
                updatedBy: userId
            },
            {
                new: true,
                runValidators: true
            }
        ).populate('createdBy updatedBy', 'firstName lastName email')

        if (!banner) {
            return httpError(next, 'Banner not found', req, 404)
        }

        res.status(200).json({
            success: true,
            message: `Banner ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: banner
        })
    } catch (error) {
        console.error('Toggle banner status error:', error)
        httpError(next, error, req, 500)
    }
}

const deleteBanner = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return httpError(next, 'Invalid banner ID', req, 400)
        }

        const banner = await bannerModel.findByIdAndDelete(id)

        if (!banner) {
            return httpError(next, 'Banner not found', req, 404)
        }

        res.status(200).json({
            success: true,
            message: 'Banner deleted successfully',
            data: { id }
        })
    } catch (error) {
        console.error('Delete banner error:', error)
        httpError(next, error, req, 500)
    }
}

const getActiveBanner = async (req, res, next) => {
    try {
        const banner = await bannerModel
            .find({
                isActive: true,
                $and: [
                    {
                        $or: [
                            { startDate: { $exists: false } },
                            { startDate: { $lte: new Date() } }
                        ]
                    },
                    {
                        $or: [
                            { endDate: { $exists: false } },
                            { endDate: { $gte: new Date() } }
                        ]
                    }
                ]
            })
            .sort({ displayOrder: 1 })
            .lean()

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: banner
        })
    } catch (error) {
        console.error('Get active banner error:', error)
        httpError(next, error, req, 500)
    }
}

export default {
    createBanner,
    getAllBanners,
    getBannerById,
    updateBanner,
    toggleBannerStatus,
    deleteBanner,
    getActiveBanner
}