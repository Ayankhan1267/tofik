import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import userModel from '../../models/user.model.js'
import specialistModel from '../../models/specialist.model.js'
import { ADMIN_ROLES, ROLE_PERMISSIONS } from '../../constant/rolePermissions.js'
import mongoose from 'mongoose'

const teamController = {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, null)
        } catch (error) {
            httpError(next, error, req, 500)
        }
    },

    getAllTeamMembers: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, search, role, sortBy = 'createdAt', sortOrder = 'desc' } = req.query

            const pageNumber = parseInt(page)
            const limitNumber = parseInt(limit)
            const skip = (pageNumber - 1) * limitNumber

            const query = {
                role: { $in: ADMIN_ROLES }
            }

            if (search) {
                query.$or = [
                    { firstName: { $regex: search, $options: 'i' } },
                    { lastName: { $regex: search, $options: 'i' } },
                    { email: { $regex: search, $options: 'i' } },
                    { phoneNumber: { $regex: search, $options: 'i' } }
                ]
            }

            if (role && ADMIN_ROLES.includes(role)) {
                query.role = role
            }

            const sortOptions = {}
            sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1

            const [teamMembers, total] = await Promise.all([
                userModel
                    .find(query)
                    .select('firstName lastName email phoneNumber role isActive createdAt')
                    .sort(sortOptions)
                    .skip(skip)
                    .limit(limitNumber)
                    .lean(),
                userModel.countDocuments(query)
            ])


            const pagination = {
                currentPage: pageNumber,
                totalPages: Math.ceil(total / limitNumber),
                totalItems: total,
                itemsPerPage: limitNumber,
                hasNext: pageNumber < Math.ceil(total / limitNumber),
                hasPrev: pageNumber > 1
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                teamMembers,
                pagination
            })
        } catch (error) {
            httpError(next, error, req, 500)
        }
    },

    getTeamMemberById: async (req, res, next) => {
        try {
            const { id } = req.params

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return httpError(next, new Error('Invalid team member ID'), req, 400)
            }

            const teamMember = await userModel
                .findOne({ _id: id, role: { $in: ADMIN_ROLES } })
                .select('-otp')
                .lean()

            if (!teamMember) {
                return httpError(next, new Error('Team member not found'), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, { teamMember })
        } catch (error) {
            httpError(next, error, req, 500)
        }
    },

    createTeamMember: async (req, res, next) => {
        try {
            const { firstName, lastName, email, phoneNumber, role } = req.body

            if (!ADMIN_ROLES.includes(role)) {
                return httpError(next, new Error('Invalid role specified'), req, 400)
            }

            const normalizedPhoneNumber = phoneNumber.replace(/\s+/g, '').replace(/[^\d+]/g, '')

            const existingUser = await userModel.findOne({
                $or: [
                    { email: email },
                    { phoneNumber: phoneNumber },
                    { phoneNumber: normalizedPhoneNumber }
                ]
            })

            if (existingUser) {
                return httpError(next, new Error('User with this email or phone already exists'), req, 400)
            }

            const existingSpecialist = await specialistModel.findOne({
                $or: [
                    { email: email },
                    { phoneNumber: phoneNumber },
                    { phoneNumber: normalizedPhoneNumber }
                ]
            })

            if (existingSpecialist) {
                return httpError(next, new Error('Specialist with this email or phone already exists'), req, 400)
            }

            const newTeamMember = new userModel({
                firstName,
                lastName,
                email,
                phoneNumber: normalizedPhoneNumber,
                role,
                isActive: true,
                isPhoneVerified: true,
                isEmailVerified: true
            })

            const savedMember = await newTeamMember.save()

            const teamMember = await userModel
                .findById(newTeamMember._id)
                .select('-otp')
                .lean()

            httpResponse(req, res, 201, 'Team member created successfully', { teamMember })
        } catch (error) {
            httpError(next, error, req, 500)
        }
    },

    updateTeamMember: async (req, res, next) => {
        try {
            const { id } = req.params
            const { firstName, lastName, email, phoneNumber, role, isActive } = req.body


            if (!mongoose.Types.ObjectId.isValid(id)) {
                return httpError(next, new Error('Invalid team member ID'), req, 400)
            }

            if (role && !ADMIN_ROLES.includes(role)) {
                return httpError(next, new Error('Invalid role specified'), req, 400)
            }

            const teamMember = await userModel.findOne({ _id: id, role: { $in: ADMIN_ROLES } })

            if (!teamMember) {
                return httpError(next, new Error('Team member not found'), req, 404)
            }

            if (email && email !== teamMember.email) {
                const existingUser = await userModel.findOne({ email, _id: { $ne: id } })
                if (existingUser) {
                    return httpError(next, new Error('Email already in use'), req, 400)
                }

                const existingSpecialist = await specialistModel.findOne({ email })
                if (existingSpecialist) {
                    return httpError(next, new Error('Email already in use by specialist'), req, 400)
                }
            }

            if (phoneNumber && phoneNumber !== teamMember.phoneNumber) {
                const normalizedPhoneNumber = phoneNumber.replace(/\s+/g, '').replace(/[^\d+]/g, '')
                const existingUser = await userModel.findOne({
                    $or: [
                        { phoneNumber, _id: { $ne: id } },
                        { phoneNumber: normalizedPhoneNumber, _id: { $ne: id } }
                    ]
                })
                if (existingUser) {
                    return httpError(next, new Error('Phone number already in use'), req, 400)
                }

                const existingSpecialist = await specialistModel.findOne({
                    $or: [
                        { phoneNumber },
                        { phoneNumber: normalizedPhoneNumber }
                    ]
                })
                if (existingSpecialist) {
                    return httpError(next, new Error('Phone number already in use by specialist'), req, 400)
                }
            }

            const updateData = {}
            if (firstName !== undefined) updateData.firstName = firstName
            if (lastName !== undefined) updateData.lastName = lastName
            if (email !== undefined) updateData.email = email
            if (phoneNumber !== undefined) {
                // Normalize phone number when updating
                updateData.phoneNumber = phoneNumber.replace(/\s+/g, '').replace(/[^\d+]/g, '')
            }
            if (role !== undefined) updateData.role = role
            if (isActive !== undefined) updateData.isActive = isActive

            const updatedTeamMember = await userModel
                .findByIdAndUpdate(id, updateData, { new: true })
                .select('-otp')
                .lean()


            httpResponse(req, res, 200, 'Team member updated successfully', { teamMember: updatedTeamMember })
        } catch (error) {
            httpError(next, error, req, 500)
        }
    },

    deleteTeamMember: async (req, res, next) => {
        try {
            const { id } = req.params

            if (!mongoose.Types.ObjectId.isValid(id)) {
                return httpError(next, new Error('Invalid team member ID'), req, 400)
            }

            const teamMember = await userModel.findOne({ _id: id, role: { $in: ADMIN_ROLES } })

            if (!teamMember) {
                return httpError(next, new Error('Team member not found'), req, 404)
            }

            if (teamMember.role === 'admin') {
                return httpError(next, new Error('Cannot delete super admin'), req, 403)
            }

            await userModel.findByIdAndDelete(id)

            httpResponse(req, res, 200, 'Team member deleted successfully', null)
        } catch (error) {
            httpError(next, error, req, 500)
        }
    },

    getRolePermissions: async (req, res, next) => {
        try {
            const { role } = req.params

            if (!ADMIN_ROLES.includes(role)) {
                return httpError(next, new Error('Invalid role'), req, 400)
            }

            const permissions = ROLE_PERMISSIONS[role] || []

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                role,
                permissions
            })
        } catch (error) {
            httpError(next, error, req, 500)
        }
    },

    getAllRoles: async (req, res, next) => {
        try {
            const roles = ADMIN_ROLES.map(role => ({
                value: role,
                label: role.split('-').map(word =>
                    word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' '),
                permissions: ROLE_PERMISSIONS[role] || []
            }))

            httpResponse(req, res, 200, responseMessage.SUCCESS, { roles })
        } catch (error) {
            httpError(next, error, req, 500)
        }
    }
}

export default teamController