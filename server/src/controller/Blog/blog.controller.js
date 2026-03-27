import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import blogModel from '../../models/blog.model.js'

export default {
    // Public: Get published blogs
    getBlogs: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, category, tag, search, featured } = req.query

            const filter = { status: 'published' }

            if (category) filter.category = category
            if (tag) filter.tags = { $in: [tag.toLowerCase()] }
            if (featured === 'true') filter.featured = true

            if (search) {
                filter.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { excerpt: { $regex: search, $options: 'i' } },
                    { tags: { $in: [new RegExp(search, 'i')] } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)
            const total = await blogModel.countDocuments(filter)

            const blogs = await blogModel
                .find(filter)
                .select('-content') // Exclude full content in list view
                .sort({ publishedAt: -1 })
                .skip(skip)
                .limit(Number(limit))

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                blogs,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages: Math.ceil(total / Number(limit))
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // Public: Get single published blog by slug (increments views)
    getBlogBySlug: async (req, res, next) => {
        try {
            const { slug } = req.params

            const blog = await blogModel.findOneAndUpdate(
                { slug, status: 'published' },
                { $inc: { views: 1 } },
                { new: true }
            )

            if (!blog) {
                return httpError(next, new Error('Blog not found'), req, 404)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, { blog })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // Admin: Create blog
    createBlog: async (req, res, next) => {
        try {
            const { title, slug, excerpt, content, coverImage, author, category, tags, seo, status, featured } = req.body

            // Auto-generate slug from title if not provided
            const generatedSlug =
                slug ||
                title
                    .toLowerCase()
                    .replace(/[^a-z0-9\s-]/g, '')
                    .replace(/\s+/g, '-')
                    .replace(/-+/g, '-')
                    .trim()

            // Check slug uniqueness
            const existing = await blogModel.findOne({ slug: generatedSlug })
            if (existing) {
                return httpError(next, new Error('A blog with this slug already exists'), req, 400)
            }

            const blog = await blogModel.create({
                title,
                slug: generatedSlug,
                excerpt,
                content,
                coverImage,
                author,
                category,
                tags,
                seo,
                status: status || 'draft',
                featured: featured || false,
                publishedAt: status === 'published' ? new Date() : undefined,
                createdBy: req.authenticatedUser?._id?.toString()
            })

            httpResponse(req, res, 201, 'Blog created successfully', { blog })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // Admin: Update blog
    updateBlog: async (req, res, next) => {
        try {
            const { id } = req.params
            const updates = req.body

            const blog = await blogModel.findById(id)
            if (!blog) {
                return httpError(next, new Error('Blog not found'), req, 404)
            }

            // Set publishedAt when first publishing
            if (updates.status === 'published' && blog.status !== 'published' && !blog.publishedAt) {
                updates.publishedAt = new Date()
            }

            // If slug is being updated, check uniqueness
            if (updates.slug && updates.slug !== blog.slug) {
                const existing = await blogModel.findOne({ slug: updates.slug, _id: { $ne: id } })
                if (existing) {
                    return httpError(next, new Error('A blog with this slug already exists'), req, 400)
                }
            }

            const updated = await blogModel.findByIdAndUpdate(id, updates, { new: true, runValidators: true })

            httpResponse(req, res, 200, 'Blog updated successfully', { blog: updated })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // Admin: Delete blog
    deleteBlog: async (req, res, next) => {
        try {
            const { id } = req.params

            const blog = await blogModel.findByIdAndDelete(id)
            if (!blog) {
                return httpError(next, new Error('Blog not found'), req, 404)
            }

            httpResponse(req, res, 200, 'Blog deleted successfully', { blog })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // Admin: Get all blogs (all statuses)
    getBlogsAdmin: async (req, res, next) => {
        try {
            const { page = 1, limit = 20, status, category, search } = req.query

            const filter = {}

            if (status) filter.status = status
            if (category) filter.category = category

            if (search) {
                filter.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { excerpt: { $regex: search, $options: 'i' } }
                ]
            }

            const skip = (Number(page) - 1) * Number(limit)
            const total = await blogModel.countDocuments(filter)

            const blogs = await blogModel
                .find(filter)
                .select('-content')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit))

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                blogs,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    totalPages: Math.ceil(total / Number(limit))
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
