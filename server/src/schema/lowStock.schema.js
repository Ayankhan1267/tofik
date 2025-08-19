import Joi from 'joi'

const getLowStockAlertsQuerySchema = Joi.object({
    threshold: Joi.number().integer().min(0).max(1000).default(10),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(50),
    sortBy: Joi.string().valid('stock', 'name', 'category', 'createdAt', 'updatedAt').default('stock'),
    sortOrder: Joi.string().valid('asc', 'desc').default('asc'),
    category: Joi.string().trim(),
    status: Joi.string().valid('active', 'inactive', 'draft').default('active')
}).unknown(false)

const getStockSummaryQuerySchema = Joi.object({
    threshold: Joi.number().integer().min(0).max(1000).default(10)
}).unknown(false)

export {
    getLowStockAlertsQuerySchema,
    getStockSummaryQuerySchema
}