'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const C = {
  teal: '#0197a6', dark: '#1A2E2B', mu: '#6B7280',
  border: '#E5E7EB', bg: '#FAFAF8', red: '#EF4444',
  green: '#10B981', gold: '#D4A853',
}

const RATINGS = ['all', '5', '4', '3', '2', '1']

function Stars({ rating }: { rating: number }) {
  return (
    <span style={{ color: '#F59E0B', letterSpacing: 1 }}>
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </span>
  )
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [ratingFilter, setRatingFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchReviews = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '50' })
      if (ratingFilter !== 'all') params.set('rating', ratingFilter)
      if (search) params.set('search', search)
      const res = await fetch(`/api/reviews?${params}`)
      const data = await res.json()
      setReviews(data.reviews || [])
      setTotal(data.total || 0)
      setTotalPages(data.totalPages || 1)
    } catch { toast.error('Failed to load reviews') }
    setLoading(false)
  }

  useEffect(() => { fetchReviews() }, [ratingFilter, page])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchReviews()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this review? This cannot be undone.')) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      toast.success('Review deleted')
      fetchReviews()
    } catch { toast.error('Failed to delete') }
    setDeleting(null)
  }

  const ratingCounts = [5, 4, 3, 2, 1].map(r => ({
    rating: r,
    count: reviews.filter(rv => rv.rating === r).length
  }))

  const avgRating = reviews.length > 0
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0'

  return (
    <div style={{ padding: '24px', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: C.dark, margin: 0 }}>Review Management</h1>
        <p style={{ color: C.mu, fontSize: 14, margin: '4px 0 0' }}>Manage all customer reviews across products</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', border: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.teal }}>{total.toLocaleString()}</div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>Total Reviews</div>
        </div>
        <div style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', border: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: C.gold }}>{avgRating} ★</div>
          <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>Avg Rating</div>
        </div>
        {ratingCounts.map(({ rating, count }) => (
          <div key={rating} style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.dark }}>{count}</div>
            <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{'★'.repeat(rating)} Reviews</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, flex: 1, minWidth: 200 }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by product or review text..."
            style={{ flex: 1, border: `1px solid ${C.border}`, borderRadius: 8, padding: '8px 12px', fontSize: 13, outline: 'none' }}
          />
          <button type="submit" style={{ background: C.teal, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            Search
          </button>
        </form>
        <div style={{ display: 'flex', gap: 6 }}>
          {RATINGS.map(r => (
            <button key={r} onClick={() => { setRatingFilter(r); setPage(1) }}
              style={{ padding: '7px 14px', borderRadius: 8, border: `1px solid ${ratingFilter === r ? C.teal : C.border}`, background: ratingFilter === r ? C.teal : '#fff', color: ratingFilter === r ? '#fff' : C.mu, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
              {r === 'all' ? 'All' : `${r}★`}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 14, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: C.mu }}>Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: C.mu }}>No reviews found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F9FAFB', borderBottom: `1px solid ${C.border}` }}>
                {['Product', 'Customer', 'Rating', 'Review', 'Date', ''].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: C.mu, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reviews.map((r, i) => (
                <tr key={r._id} style={{ borderBottom: i < reviews.length - 1 ? `1px solid ${C.border}` : 'none', transition: 'background 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#F9FAFB')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#fff')}>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: C.dark, maxWidth: 160 }}>
                    <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.productName}</div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: C.mu, whiteSpace: 'nowrap' }}>{r.userName}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <Stars rating={r.rating} />
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: C.mu, maxWidth: 300 }}>
                    <div style={{ overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {r.review || <span style={{ fontStyle: 'italic', color: '#D1D5DB' }}>No text</span>}
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: C.mu, whiteSpace: 'nowrap' }}>
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => handleDelete(r._id)} disabled={deleting === r._id}
                      style={{ background: 'rgba(239,68,68,0.08)', color: C.red, border: `1px solid rgba(239,68,68,0.2)`, borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                      {deleting === r._id ? '...' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          {[...Array(Math.min(totalPages, 10))].map((_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${page === i + 1 ? C.teal : C.border}`, background: page === i + 1 ? C.teal : '#fff', color: page === i + 1 ? '#fff' : C.mu, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
