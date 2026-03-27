'use client'
import { useState, useEffect, Suspense } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Clock, Eye, Calendar, Tag, Share2, BookOpen } from 'lucide-react'
import { blogService } from '@/services/blogService'

const CATEGORY_COLORS = {
    skincare: 'bg-teal-100 text-teal-700',
    ingredients: 'bg-amber-100 text-amber-700',
    tips: 'bg-purple-100 text-purple-700',
    lifestyle: 'bg-pink-100 text-pink-700',
    science: 'bg-blue-100 text-blue-700',
    news: 'bg-green-100 text-green-700'
}

function BlogPostContent() {
    const { slug } = useParams()
    const router = useRouter()
    const [blog, setBlog] = useState(null)
    const [related, setRelated] = useState([])
    const [loading, setLoading] = useState(true)
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        if (!slug) return
        const fetchBlog = async () => {
            setLoading(true)
            try {
                const res = await blogService.getBlogBySlug(slug)
                const data = res.data?.blog
                setBlog(data)
                // Fetch related by same category
                if (data?.category) {
                    const rel = await blogService.getBlogs({ category: data.category, limit: 3 })
                    setRelated((rel.data?.blogs || []).filter(b => b.slug !== slug))
                }
            } catch {
                router.push('/blog')
            }
            setLoading(false)
        }
        fetchBlog()
    }, [slug])

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({ title: blog?.title, url: window.location.href })
        } else {
            navigator.clipboard.writeText(window.location.href)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    if (loading) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-12">
                <div className="animate-pulse space-y-6">
                    <div className="h-6 bg-gray-200 rounded w-1/4" />
                    <div className="h-10 bg-gray-200 rounded w-3/4" />
                    <div className="h-64 bg-gray-200 rounded-2xl" />
                    <div className="space-y-3">
                        {[...Array(8)].map((_, i) => <div key={i} className={`h-4 bg-gray-200 rounded ${i % 3 === 2 ? 'w-2/3' : 'w-full'}`} />)}
                    </div>
                </div>
            </div>
        )
    }

    if (!blog) return null

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Back button */}
            <div className="max-w-3xl mx-auto px-4 pt-6">
                <Link href="/blog" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0197a6] transition-colors text-sm font-medium">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Blog
                </Link>
            </div>

            <article className="max-w-3xl mx-auto px-4 py-8">
                {/* Header */}
                <header className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${CATEGORY_COLORS[blog.category] || 'bg-gray-100 text-gray-700'}`}>
                            {blog.category}
                        </span>
                        {blog.featured && (
                            <span className="bg-[#0197a6] text-white text-xs font-semibold px-3 py-1 rounded-full">Featured</span>
                        )}
                    </div>

                    <h1 className="text-2xl md:text-4xl font-bold text-gray-900 leading-tight mb-4">
                        {blog.title}
                    </h1>

                    <p className="text-gray-500 text-lg leading-relaxed mb-6">{blog.excerpt}</p>

                    {/* Meta row */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400 pb-6 border-b border-gray-200">
                        <span className="flex items-center gap-1.5 font-medium text-gray-600">
                            <div className="w-7 h-7 rounded-full bg-[#0197a6] text-white flex items-center justify-center text-xs font-bold">
                                {blog.author?.[0]?.toUpperCase() || 'R'}
                            </div>
                            {blog.author}
                        </span>
                        {blog.publishedAt && (
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                {new Date(blog.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                            </span>
                        )}
                        <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {blog.readTime} min read
                        </span>
                        <span className="flex items-center gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            {blog.views?.toLocaleString() || 0} views
                        </span>
                        <button onClick={handleShare} className="ml-auto flex items-center gap-1.5 text-[#0197a6] hover:text-[#017d89] font-medium transition-colors">
                            <Share2 className="w-3.5 h-3.5" />
                            {copied ? 'Copied!' : 'Share'}
                        </button>
                    </div>
                </header>

                {/* Cover Image */}
                {blog.coverImage?.url && (
                    <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8 bg-gradient-to-br from-teal-50 to-amber-50">
                        <Image src={blog.coverImage.url} alt={blog.coverImage.altText || blog.title} fill className="object-cover" />
                    </div>
                )}

                {/* Content */}
                <div
                    className="prose prose-gray max-w-none prose-headings:text-gray-900 prose-headings:font-bold prose-a:text-[#0197a6] prose-img:rounded-xl"
                    dangerouslySetInnerHTML={{ __html: blog.content }}
                />

                {/* Tags */}
                {blog.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-200">
                        <Tag className="w-4 h-4 text-gray-400 mt-0.5" />
                        {blog.tags.map(tag => (
                            <Link key={tag} href={`/blog?tag=${tag}`} className="text-sm bg-gray-100 hover:bg-[#0197a6]/10 text-gray-600 hover:text-[#0197a6] px-3 py-1 rounded-full transition-colors">
                                #{tag}
                            </Link>
                        ))}
                    </div>
                )}

                {/* CTA */}
                <div className="mt-12 bg-gradient-to-r from-[#0197a6] to-[#017d89] rounded-2xl p-8 text-white text-center">
                    <h3 className="text-xl font-bold mb-2">Ready to Transform Your Skin?</h3>
                    <p className="text-white/80 mb-6">Discover skincare rooted in ancient Indian ingredients — pulses, grains, and botanicals formulated for Indian skin.</p>
                    <div className="flex gap-3 justify-center flex-wrap">
                        <Link href="/products" className="bg-white text-[#0197a6] font-semibold px-6 py-3 rounded-xl hover:bg-gray-100 transition-colors">
                            Shop Now
                        </Link>
                        <Link href="/skin-analysis" className="border border-white/50 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
                            Free Skin Analysis
                        </Link>
                    </div>
                </div>
            </article>

            {/* Related Posts */}
            {related.length > 0 && (
                <section className="max-w-3xl mx-auto px-4 pb-16">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Related Articles</h2>
                    <div className="grid md:grid-cols-3 gap-4">
                        {related.map(post => (
                            <Link key={post._id} href={`/blog/${post.slug}`} className="group block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-100">
                                <div className="relative h-32 bg-gradient-to-br from-teal-50 to-amber-50">
                                    {post.coverImage?.url ? (
                                        <Image src={post.coverImage.url} alt={post.title} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <BookOpen className="w-8 h-8 text-[#0197a6]/30" />
                                        </div>
                                    )}
                                </div>
                                <div className="p-4">
                                    <h4 className="font-semibold text-sm text-gray-800 line-clamp-2 group-hover:text-[#0197a6] transition-colors">{post.title}</h4>
                                    <p className="text-xs text-gray-400 mt-1">{post.readTime} min read</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}

export default function BlogPostPage() {
    return (
        <Suspense fallback={<div className="max-w-3xl mx-auto px-4 py-12 animate-pulse"><div className="h-10 bg-gray-200 rounded w-3/4 mb-4" /><div className="h-64 bg-gray-200 rounded-2xl" /></div>}>
            <BlogPostContent />
        </Suspense>
    )
}
