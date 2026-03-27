import mongoose from 'mongoose'
import categoryModel from '../../models/category.model.js'
import httpError from '../../util/httpError.js'
import responseMessage from '../../constant/responseMessage.js'

const getCategories = async (req, res, next) => {
    try {
        const categories = await categoryModel
            .find({ isActive: true })
            .sort({ displayOrder: 1, createdAt: 1 })
            .lean()

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: categories
        })
    } catch (error) {
        httpError(next, error, req, 500)
    }
}

const getAllCategoriesAdmin = async (req, res, next) => {
    try {
        const categories = await categoryModel
            .find({})
            .sort({ displayOrder: 1, createdAt: 1 })
            .lean()

        res.status(200).json({
            success: true,
            message: responseMessage.SUCCESS,
            data: categories
        })
    } catch (error) {
        httpError(next, error, req, 500)
    }
}

const createCategory = async (req, res, next) => {
    try {
        const { name, slug, image, displayOrder = 0, isActive = true } = req.body
        const userId = req.authenticatedUser?.id || req.authenticatedUser?._id

        const existing = await categoryModel.findOne({ slug })
        if (existing) {
            return httpError(next, 'Category with this slug already exists', req, 409)
        }

        const category = new categoryModel({
            name, slug, image, displayOrder, isActive,
            createdBy: userId
        })
        await category.save()

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category
        })
    } catch (error) {
        httpError(next, error, req, 500)
    }
}

const updateCategory = async (req, res, next) => {
    try {
        const { id } = req.params
        const updateData = req.body

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return httpError(next, 'Invalid category ID', req, 400)
        }

        if (updateData.slug) {
            const existing = await categoryModel.findOne({ slug: updateData.slug, _id: { $ne: id } })
            if (existing) {
                return httpError(next, 'Category with this slug already exists', req, 409)
            }
        }

        const category = await categoryModel.findByIdAndUpdate(
            id, updateData, { new: true, runValidators: true }
        )

        if (!category) return httpError(next, 'Category not found', req, 404)

        res.status(200).json({
            success: true,
            message: 'Category updated successfully',
            data: category
        })
    } catch (error) {
        httpError(next, error, req, 500)
    }
}

const deleteCategory = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return httpError(next, 'Invalid category ID', req, 400)
        }

        const category = await categoryModel.findByIdAndDelete(id)
        if (!category) return httpError(next, 'Category not found', req, 404)

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully',
            data: { id }
        })
    } catch (error) {
        httpError(next, error, req, 500)
    }
}

const reorderCategories = async (req, res, next) => {
    try {
        const { categories } = req.body
        // categories: [{ id, displayOrder }]

        const updates = categories.map(({ id, displayOrder }) =>
            categoryModel.findByIdAndUpdate(id, { displayOrder })
        )
        await Promise.all(updates)

        res.status(200).json({
            success: true,
            message: 'Categories reordered successfully'
        })
    } catch (error) {
        httpError(next, error, req, 500)
    }
}

export default {
    getCategories,
    getAllCategoriesAdmin,
    createCategory,
    updateCategory,
    deleteCategory,
    reorderCategories
}
