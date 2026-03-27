import mongoose from 'mongoose'

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        slug: {
            type: String,
            unique: true,
            required: true,
            lowercase: true,
            trim: true
        },
        excerpt: {
            type: String,
            required: true,
            trim: true,
            maxlength: 300
        },
        content: {
            type: String,
            required: true
        },
        coverImage: {
            url: { type: String, default: '' },
            altText: { type: String, default: '' }
        },
        author: {
            type: String,
            default: 'Rabt Naturals Team'
        },
        category: {
            type: String,
            enum: ['skincare', 'ingredients', 'tips', 'lifestyle', 'science', 'news'],
            default: 'skincare'
        },
        tags: [{ type: String, trim: true, lowercase: true }],
        seo: {
            metaTitle: { type: String, trim: true },
            metaDescription: { type: String, trim: true },
            focusKeyword: { type: String, trim: true },
            canonicalUrl: { type: String, trim: true }
        },
        status: {
            type: String,
            enum: ['draft', 'published', 'archived'],
            default: 'draft'
        },
        publishedAt: {
            type: Date
        },
        readTime: {
            type: Number,
            default: 1
        },
        views: {
            type: Number,
            default: 0
        },
        featured: {
            type: Boolean,
            default: false
        },
        createdBy: {
            type: String
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
)

// Auto-generate slug from title if not provided
blogSchema.pre('save', function (next) {
    if (this.isModified('title') && !this.slug) {
        this.slug = this.title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim()
    }

    // Auto-calculate read time (~200 words per minute)
    if (this.isModified('content') && this.content) {
        const wordCount = this.content.split(/\s+/).length
        this.readTime = Math.max(1, Math.ceil(wordCount / 200))
    }

    next()
})

// Indexes
blogSchema.index({ status: 1, publishedAt: -1 })
blogSchema.index({ category: 1, status: 1 })
blogSchema.index({ featured: 1, status: 1 })
blogSchema.index({ slug: 1 })
blogSchema.index({ title: 'text', excerpt: 'text', content: 'text' })

export default mongoose.model('Blog', blogSchema)
