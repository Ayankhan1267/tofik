import { z } from 'zod'
import { ADMIN_ROLES } from '../constant/rolePermissions.js'

export const createTeamMemberSchema = z.object({
    firstName: z.string()
        .trim()
        .min(2, 'First name must be at least 2 characters')
        .max(50, 'First name cannot exceed 50 characters'),
    
    lastName: z.string()
        .trim()
        .min(2, 'Last name must be at least 2 characters')
        .max(50, 'Last name cannot exceed 50 characters'),
    
    email: z.string()
        .email('Please enter a valid email')
        .trim()
        .toLowerCase(),
    
    phoneNumber: z.string()
        .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
    
    role: z.string()
        .refine(role => ADMIN_ROLES.includes(role) && role !== 'admin', {
            message: 'Invalid role specified. Admin role cannot be assigned through this interface.'
        })
})

export const updateTeamMemberSchema = z.object({
    firstName: z.string()
        .trim()
        .min(2, 'First name must be at least 2 characters')
        .max(50, 'First name cannot exceed 50 characters')
        .optional(),
    
    lastName: z.string()
        .trim()
        .min(2, 'Last name must be at least 2 characters')
        .max(50, 'Last name cannot exceed 50 characters')
        .optional(),
    
    email: z.string()
        .email('Please enter a valid email')
        .trim()
        .toLowerCase()
        .optional(),
    
    phoneNumber: z.string()
        .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number')
        .optional(),
    
    role: z.string()
        .refine(role => ADMIN_ROLES.includes(role) && role !== 'admin', {
            message: 'Invalid role specified. Admin role cannot be assigned through this interface.'
        })
        .optional(),
    
    isActive: z.boolean({
        errorMap: () => ({ message: 'isActive must be a boolean value' })
    }).optional()
})

export const teamMemberIdSchema = z.object({
    id: z.string()
        .regex(/^[0-9a-fA-F]{24}$/, 'Invalid team member ID format')
})

export const getTeamMembersQuerySchema = z.object({
    page: z.coerce.number()
        .int('Page must be an integer')
        .min(1, 'Page must be at least 1')
        .default(1),
    
    limit: z.coerce.number()
        .int('Limit must be an integer')
        .min(1, 'Limit must be at least 1')
        .max(100, 'Limit cannot exceed 100')
        .default(10),
    
    search: z.string()
        .trim()
        .min(2, 'Search term must be at least 2 characters')
        .max(100, 'Search term cannot exceed 100 characters')
        .optional(),
    
    role: z.enum(ADMIN_ROLES, {
        errorMap: () => ({ message: 'Invalid role specified' })
    }).optional(),
    
    sortBy: z.enum(['firstName', 'lastName', 'email', 'role', 'createdAt', 'isActive'], {
        errorMap: () => ({ message: 'Invalid sortBy field' })
    }).default('createdAt'),
    
    sortOrder: z.enum(['asc', 'desc'], {
        errorMap: () => ({ message: 'Sort order must be asc or desc' })
    }).default('desc')
})

export const roleSchema = z.object({
    role: z.enum(ADMIN_ROLES, {
        errorMap: () => ({ message: 'Invalid role specified' })
    })
})