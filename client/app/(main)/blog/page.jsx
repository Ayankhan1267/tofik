'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, Clock, Eye, Tag, ChevronRight, BookOpen } from 'lucide-react'
import { blogService } from '@/services/blogService'

const CATEGORIES = [
    { value: '', label: 'All' },
    { value: 'skincare', label: 'Skincare' },
    { value: 'ingredients', label: 'Ingredients' },
    { value: 'tips', label: 'Tips & Tricks' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'science', label: 'Science' },
    { value: 'news', label: 'News' }
]

const CATEGORY_COLORS = {
    skincare: 'bg-teal-100 text-teal-700',
    ingredients: 'bg-amber-100 text-amber-700',
    tips: 'bg-purple-100 text-purple-700',
    lifestyle: 'bg-pink-100 text-pink-700',
    science: 'bg-blue-100 text-blue-700',
    news: 'bg-green-100 text-green-700'
}

function BlogCard({ blog }) {
    return (
        <Link href={`/blog/${blog.slug}`} className="group block">
            <article className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 h-full border border-gray-100 group-hover:border-[#0197a6]/30">
                {/* Cover Image */}
                <div className="relative h-48 bg-gradient-to-br from-teal-50 to-amber-50 overflow-hidden">
                    {blog.coverImage?.url ? (
                        <Image src={blog.coverImage.url} alt={blog.coverImage.altText || blog.title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-16 h-16 text-[#0197a6]/30" />
                        </div>
                    )}
                    {/* Category Badge */}
                    <span className={`absolute top-3 left-3 text-xs font-semibold px-3 py-1 rounded-full ${CATEGORY_COLORS[blog.category] || 'bg-gray-100 text-gray-700'}`}>
                        {blog.category}
                    </span>
                    {blog.featured && (
                        <span className="absolute top-3 right-3 bg-[#0197a6] text-white text-xs font-semibold px-3 py-1 rounded-full">
                            Featured
                        </span>
                    )}
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col gap-3">
                    <h3 className="font-bold text-gray-900 text-base leading-snug line-clamp-2 group-hover:text-[#0197a6] transition-colors">
                        {blog.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">{blog.excerpt}</p>

                    {/* Tags */}
                    {blog.tags?.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                            {blog.tags.slice(0, 3).map(tag => (
                                <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}

                    {/* Meta */}
                    <div className="flex items-center gap-4 text-xs text-gray-400 pt-1 border-t border-gray-100 mt-auto">
                        <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {blog.readTime} min read
                        </span>
                        <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {blog.views?.toLocaleString() || 0} views
                        </span>
                        <span className="ml-auto text-gray-400">
                            {blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                        </span>
                    </div>
                </div>
            </article>
        </Link>
    )
}

export default function BlogPage() {
    const [blogs, setBlogs] = useState([])
    const [featured, setFeatured] = useState([])
    const [loading, setLoading] = useState(true)
    const [category, setCategory] = useState('')
    const [search, setSearch] = useState('')
    const [searchInput, setSearchInput] = useState('')
    const [page, setPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)

    useEffect(() => {
        const fetchBlogs = async () => {
            setLoading(true)
            try {
                const res = await blogService.getBlogs({ category, search, page, limit: 12 })
                setBlogs(res.data?.blogs || [])
                setTotalPages(res.data?.pagination?.totalPages || 1)
            } catch {}
            setLoading(false)
        }
        fetchBlogs()
    }, [category, search, page])

    useEffect(() => {
        blogService.getBlogs({ featured: 'true', limit: 3 }).then(res => {
            setFeatured(res.data?.blogs || [])
        }).catch(() => {})
    }, [])

    const handleSearch = (e) => {
        e.preventDefault()
        setSearch(searchInput)
        setPage(1)
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero */}
            <section className="bg-gradient-to-br from-[#0197a6] via-[#017d89] to-[#015f69] text-white py-16 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <span className="inline-block bg-white/20 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                        Rabt Naturals Blog
                    </span>
                    <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                        Skincare Tips, <br className="hidden md:block" />
                        Ingredients & More
                    </h1>
                    <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
                        Discover the science behind Indian ingredients, expert skincare routines, and tips for glowing skin — rooted in tradition, backed by science.
                    </p>
                    {/* Search */}
                    <form onSubmit={handleSearch} className="flex max-w-md mx-auto gap-2">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search articles..."
                                value={searchInput}
                                onChange={e => setSearchInput(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-white/50"
                            />
                        </div>
                        <button type="submit" className="bg-white text-[#0197a6] font-semibold px-5 py-3 rounded-xl hover:bg-gray-100 transition-colors">
                            Search
                        </button>
                    </form>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 py-12">
                {/* Featured Posts */}
                {featured.length > 0 && !search && !category && page === 1 && (
                    <section className="mb-12">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                            <span className="w-1 h-6 bg-[#0197a6] rounded-full inline-block"></span>
                            Featured Articles
                        </h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            {featured.map(blog => <BlogCard key={blog._id} blog={blog} />)}
                        </div>
                    </section>
                )}

                {/* Category Filter */}
                <div className="flex gap-2 flex-wrap mb-8">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.value}
                            onClick={() => { setCategory(cat.value); setPage(1) }}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                                category === cat.value
                                    ? 'bg-[#0197a6] text-white shadow-md'
                                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Blog Grid */}
                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl h-72 animate-pulse" />
                        ))}
                    </div>
                ) : blogs.length === 0 ? (
                    <div className="text-center py-20">
                        <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No articles found</p>
                        <button onClick={() => { setSearch(''); setSearchInput(''); setCategory(''); setPage(1) }} className="mt-4 text-[#0197a6] hover:underline text-sm">
                            Clear filters
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {blogs.map(blog => <BlogCard key={blog._id} blog={blog} />)}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex justify-center gap-2 mt-10">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setPage(i + 1)}
                                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${
                                            page === i + 1
                                                ? 'bg-[#0197a6] text-white'
                                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                                        }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
