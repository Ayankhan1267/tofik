'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const C = {
  teal: '#0197a6', dark: '#1A2E2B', mu: '#6B7280',
  border: '#E5E7EB', bg: '#FAFAF8', red: '#EF4444',
  green: '#10B981', gold: '#D4A853', purple: '#8B5CF6',
}

const CATEGORIES = ['skincare', 'ingredients', 'tips', 'lifestyle', 'science', 'news']
const STATUS_COLORS: Record<string, string> = {
  published: C.green, draft: C.gold, archived: C.mu
}

const EMPTY_FORM = {
  title: '', slug: '', excerpt: '', content: '', author: 'Rabt Naturals Team',
  category: 'skincare', tags: '', status: 'draft', featured: false,
  seoMetaTitle: '', seoMetaDescription: '', focusKeyword: '', coverImageUrl: ''
}

function BlogModal({ initial, onClose, onSave }: { initial?: any; onClose: () => void; onSave: (data: any) => void }) {
  const [form, setForm] = useState(initial ? {
    ...EMPTY_FORM,
    ...initial,
    tags: (initial.tags || []).join(', '),
    seoMetaTitle: initial.seo?.metaTitle || '',
    seoMetaDescription: initial.seo?.metaDescription || '',
    focusKeyword: initial.seo?.focusKeyword || '',
    coverImageUrl: initial.coverImage?.url || '',
  } : EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState('content')

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }))

  // Auto-generate slug from title
  const handleTitleChange = (v: string) => {
    set('title', v)
    if (!initial?._id) {
      set('slug', v.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-').trim())
    }
  }

  const handleSave = async () => {
    if (!form.title || !form.excerpt || !form.content) { toast.error('Title, excerpt, and content are required'); return }
    setSaving(true)
    await onSave({
      ...form,
      tags: form.tags ? form.tags.split(',').map((t: string) => t.trim().toLowerCase()).filter(Boolean) : [],
      coverImage: { url: form.coverImageUrl, altText: form.title },
      seo: { metaTitle: form.seoMetaTitle, metaDescription: form.seoMetaDescription, focusKeyword: form.focusKeyword },
    })
    setSaving(false)
  }

  const inputStyle = { width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' as const }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 0, width: '100%', maxWidth: 680, maxHeight: '92vh', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <div style={{ padding: '20px 24px 0', borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.dark }}>{initial?._id ? 'Edit Blog Post' : 'New Blog Post'}</h3>
            <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: C.mu }}>×</button>
          </div>
          <div style={{ display: 'flex', gap: 0 }}>
            {['content', 'seo'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{ padding: '8px 16px', border: 'none', background: 'none', fontSize: 13, fontWeight: tab === t ? 700 : 500, color: tab === t ? C.teal : C.mu, borderBottom: tab === t ? `2px solid ${C.teal}` : '2px solid transparent', cursor: 'pointer' }}>
                {t.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {tab === 'content' ? (
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Title *</label>
                <input value={form.title} onChange={e => handleTitleChange(e.target.value)} placeholder="Blog post title..." style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>URL Slug</label>
                <input value={form.slug} onChange={e => set('slug', e.target.value)} placeholder="auto-generated-from-title" style={{ ...inputStyle, fontFamily: 'monospace', fontSize: 12 }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Excerpt * (max 300 chars)</label>
                <textarea value={form.excerpt} onChange={e => set('excerpt', e.target.value)} placeholder="Short summary shown in blog listing..." rows={2} maxLength={300}
                  style={{ ...inputStyle, resize: 'vertical' }} />
                <div style={{ fontSize: 11, color: form.excerpt.length > 280 ? C.red : C.mu, textAlign: 'right', marginTop: 2 }}>{form.excerpt.length}/300</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Content * (HTML supported)</label>
                <textarea value={form.content} onChange={e => set('content', e.target.value)} placeholder="<p>Write your full blog content here...</p>" rows={10}
                  style={{ ...inputStyle, resize: 'vertical', fontFamily: 'monospace', fontSize: 12 }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Category</label>
                  <select value={form.category} onChange={e => set('category', e.target.value)} style={inputStyle}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Status</label>
                  <select value={form.status} onChange={e => set('status', e.target.value)} style={inputStyle}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Tags (comma-separated)</label>
                <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="skincare, moisturizer, oily skin" style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Cover Image URL</label>
                <input value={form.coverImageUrl} onChange={e => set('coverImageUrl', e.target.value)} placeholder="https://..." style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Author</label>
                <input value={form.author} onChange={e => set('author', e.target.value)} style={inputStyle} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.featured} onChange={e => set('featured', e.target.checked)} style={{ width: 16, height: 16, accentColor: C.teal }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: C.dark }}>Mark as Featured</span>
              </label>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 14 }}>
              <div style={{ background: 'rgba(1,151,166,0.05)', borderRadius: 10, padding: 14, border: `1px solid rgba(1,151,166,0.15)` }}>
                <p style={{ margin: 0, fontSize: 12, color: C.teal, fontWeight: 600 }}>💡 SEO Tips</p>
                <p style={{ margin: '6px 0 0', fontSize: 12, color: C.mu }}>Meta title: 50-60 chars · Meta description: 150-160 chars · Focus keyword: main search term you want to rank for</p>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>SEO Meta Title (50-60 chars)</label>
                <input value={form.seoMetaTitle} onChange={e => set('seoMetaTitle', e.target.value)} placeholder="Rabt Naturals: Your Blog Title Here" maxLength={70} style={inputStyle} />
                <div style={{ fontSize: 11, color: form.seoMetaTitle.length > 60 ? C.red : C.mu, textAlign: 'right', marginTop: 2 }}>{form.seoMetaTitle.length}/60</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Meta Description (150-160 chars)</label>
                <textarea value={form.seoMetaDescription} onChange={e => set('seoMetaDescription', e.target.value)} placeholder="Describe what this article is about in 2-3 sentences..." rows={3} maxLength={170}
                  style={{ ...inputStyle, resize: 'vertical' }} />
                <div style={{ fontSize: 11, color: form.seoMetaDescription.length > 160 ? C.red : C.mu, textAlign: 'right', marginTop: 2 }}>{form.seoMetaDescription.length}/160</div>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Focus Keyword</label>
                <input value={form.focusKeyword} onChange={e => set('focusKeyword', e.target.value)} placeholder="e.g. best moisturizer for oily skin india" style={inputStyle} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: `1px solid ${C.border}`, display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 9, border: `1px solid ${C.border}`, background: '#fff', color: C.mu, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleSave} disabled={saving}
            style={{ flex: 2, padding: '10px', borderRadius: 9, border: 'none', background: C.teal, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : (initial?._id ? 'Update Post' : form.status === 'published' ? 'Publish Post' : 'Save Draft')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [total, setTotal] = useState(0)

  const fetchBlogs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ limit: '50' })
      if (statusFilter !== 'all') params.set('status', statusFilter)
      const res = await fetch(`/api/blogs?${params}`)
      const data = await res.json()
      setBlogs(data.blogs || [])
      setTotal(data.total || 0)
    } catch { toast.error('Failed to load blogs') }
    setLoading(false)
  }

  useEffect(() => { fetchBlogs() }, [statusFilter])

  const handleSave = async (form: any) => {
    try {
      if (editing?._id) {
        const res = await fetch('/api/blogs', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, _id: editing._id }) })
        const data = await res.json()
        if (data.error) throw new Error(data.error)
        toast.success('Blog updated!')
      } else {
        const res = await fetch('/api/blogs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
        const data = await res.json()
        if (data.error) throw new Error(data.error)
        toast.success('Blog saved!')
      }
      setShowModal(false)
      setEditing(null)
      fetchBlogs()
    } catch (e: any) { toast.error(e.message || 'Failed to save') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this blog post?')) return
    setDeleting(id)
    try {
      await fetch(`/api/blogs?id=${id}`, { method: 'DELETE' })
      toast.success('Deleted')
      fetchBlogs()
    } catch { toast.error('Failed to delete') }
    setDeleting(null)
  }

  const counts = { all: total, published: blogs.filter(b => b.status === 'published').length, draft: blogs.filter(b => b.status === 'draft').length, archived: blogs.filter(b => b.status === 'archived').length }

  return (
    <div style={{ padding: '24px', maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: C.dark, margin: 0 }}>Blog Management</h1>
          <p style={{ color: C.mu, fontSize: 14, margin: '4px 0 0' }}>Create and manage SEO-friendly blog posts</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }}
          style={{ background: C.teal, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
          + New Post
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12, marginBottom: 24 }}>
        {Object.entries(counts).map(([k, v]) => (
          <div key={k} onClick={() => setStatusFilter(k)} style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', border: `2px solid ${statusFilter === k ? C.teal : C.border}`, cursor: 'pointer' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: STATUS_COLORS[k] || C.teal }}>{v}</div>
            <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{k.charAt(0).toUpperCase() + k.slice(1)}</div>
          </div>
        ))}
      </div>

      {/* Blog List */}
      <div style={{ background: '#fff', borderRadius: 14, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: C.mu }}>Loading posts...</div>
        ) : blogs.length === 0 ? (
          <div style={{ padding: 60, textAlign: 'center', color: C.mu }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>✍️</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No blog posts yet</div>
            <div style={{ fontSize: 13 }}>Create your first post to start driving organic traffic</div>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F9FAFB', borderBottom: `1px solid ${C.border}` }}>
                {['Title', 'Category', 'Status', 'Views', 'Date', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: C.mu, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {blogs.map((b, i) => (
                <tr key={b._id} style={{ borderBottom: i < blogs.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                  <td style={{ padding: '12px 16px', maxWidth: 280 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: C.dark, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</div>
                    <div style={{ fontSize: 11, color: C.mu, fontFamily: 'monospace', marginTop: 2 }}>{b.slug}</div>
                    {b.featured && <span style={{ fontSize: 10, background: 'rgba(1,151,166,0.1)', color: C.teal, padding: '1px 6px', borderRadius: 10, fontWeight: 600 }}>Featured</span>}
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: C.mu }}>{b.category}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: `${STATUS_COLORS[b.status]}20`, color: STATUS_COLORS[b.status] }}>
                      {b.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: C.mu }}>{(b.views || 0).toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: C.mu, whiteSpace: 'nowrap' }}>
                    {b.publishedAt ? new Date(b.publishedAt).toLocaleDateString('en-IN') : new Date(b.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => { setEditing(b); setShowModal(true) }}
                        style={{ background: 'rgba(1,151,166,0.08)', color: C.teal, border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Edit</button>
                      <a href={`https://rabtnaturals.com/blog/${b.slug}`} target="_blank" rel="noopener noreferrer"
                        style={{ background: 'rgba(16,185,129,0.08)', color: C.green, border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600, textDecoration: 'none', display: 'inline-block' }}>View</a>
                      <button onClick={() => handleDelete(b._id)} disabled={deleting === b._id}
                        style={{ background: 'rgba(239,68,68,0.08)', color: C.red, border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                        {deleting === b._id ? '...' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <BlogModal
          initial={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
