'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import Image from 'next/image'

interface Banner {
  _id: string
  title: string
  description?: string
  desktopImage: { url: string; altText?: string }
  mobileImage: { url: string; altText?: string }
  link?: { url?: string; text?: string; target?: string }
  isActive: boolean
  displayOrder: number
  startDate?: string
  endDate?: string
}

const EMPTY_BANNER: Omit<Banner, '_id'> = {
  title: '',
  description: '',
  desktopImage: { url: '', altText: '' },
  mobileImage: { url: '', altText: '' },
  link: { url: '', text: '', target: '_self' },
  isActive: false,
  displayOrder: 0,
}

export default function BannersPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<Banner, '_id'>>(EMPTY_BANNER)
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadBanners() }, [])

  async function loadBanners() {
    setLoading(true)
    try {
      const res = await fetch('/api/banners')
      const data = await res.json()
      setBanners(data.banners || [])
    } catch { toast.error('Failed to load banners') }
    setLoading(false)
  }

  function openCreate() {
    setForm(EMPTY_BANNER)
    setEditingId(null)
    setShowForm(true)
  }

  function openEdit(b: Banner) {
    setForm({
      title: b.title,
      description: b.description || '',
      desktopImage: b.desktopImage || { url: '', altText: '' },
      mobileImage: b.mobileImage || { url: '', altText: '' },
      link: b.link || { url: '', text: '', target: '_self' },
      isActive: b.isActive,
      displayOrder: b.displayOrder,
      startDate: b.startDate,
      endDate: b.endDate,
    })
    setEditingId(b._id)
    setShowForm(true)
  }

  async function saveBanner() {
    if (!form.title.trim()) { toast.error('Title required'); return }
    if (!form.desktopImage.url && !form.mobileImage.url) { toast.error('At least one image required'); return }

    setSaving(true)
    try {
      const url = editingId ? `/api/banners/${editingId}` : '/api/banners'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const d = await res.json()
        toast.error(d.error || 'Save failed')
      } else {
        toast.success(editingId ? 'Banner updated!' : 'Banner created!')
        setShowForm(false)
        loadBanners()
      }
    } catch { toast.error('Save failed') }
    setSaving(false)
  }

  async function deleteBanner(id: string) {
    if (!confirm('Delete this banner?')) return
    try {
      await fetch(`/api/banners/${id}`, { method: 'DELETE' })
      toast.success('Banner deleted')
      loadBanners()
    } catch { toast.error('Delete failed') }
  }

  async function toggleActive(b: Banner) {
    try {
      await fetch(`/api/banners/${b._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !b.isActive }),
      })
      toast.success(`Banner ${b.isActive ? 'deactivated' : 'activated'}`)
      loadBanners()
    } catch { toast.error('Update failed') }
  }

  const setField = (path: string, value: any) => {
    setForm(prev => {
      const next = { ...prev }
      const keys = path.split('.')
      let obj: any = next
      for (let i = 0; i < keys.length - 1; i++) {
        obj[keys[i]] = { ...obj[keys[i]] }
        obj = obj[keys[i]]
      }
      obj[keys[keys.length - 1]] = value
      return next
    })
  }

  return (
    <div style={{ padding: '16px', maxWidth: 960, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>🖼️ Banner Management</h1>
        <p style={{ color: '#6b7280', fontSize: 13, marginTop: 4, marginBottom: 16 }}>Manage homepage carousel banners (desktop + mobile)</p>
        <button
          onClick={openCreate}
          style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#0d9488', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 24px', fontSize: 15, fontWeight: 700, cursor: 'pointer', width: '100%', justifyContent: 'center' }}>
          ➕ Add New Banner
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total', value: banners.length, color: '#111827' },
          { label: 'Active', value: banners.filter(b => b.isActive).length, color: '#16a34a' },
          { label: 'Inactive', value: banners.filter(b => !b.isActive).length, color: '#9ca3af' },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', border: '1px solid #f3f4f6', borderRadius: 12, padding: '12px 8px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: '#6b7280' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Banner List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600" />
        </div>
      ) : banners.length === 0 ? (
        <div className="text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
          <div className="text-4xl mb-3">🖼️</div>
          <p className="text-gray-500 font-medium">No banners yet</p>
          <p className="text-gray-400 text-sm mt-1">Click "+ Add Banner" to create the first one</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {banners.map((b) => (
            <div key={b._id} style={{ background: '#fff', border: '1px solid #f3f4f6', borderRadius: 16, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
              <div style={{ padding: 14 }}>
                {/* Previews row */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 100, height: 52, background: '#f3f4f6', borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                    {b.desktopImage?.url
                      ? <img src={b.desktopImage.url} alt={b.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#9ca3af' }}>Desktop</div>}
                  </div>
                  <div style={{ width: 30, height: 52, background: '#f3f4f6', borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
                    {b.mobileImage?.url
                      ? <img src={b.mobileImage.url} alt={b.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, color: '#9ca3af' }}>M</div>}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: 14, color: '#111827' }}>{b.title}</span>
                      <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, fontWeight: 600, background: b.isActive ? '#dcfce7' : '#f3f4f6', color: b.isActive ? '#16a34a' : '#6b7280' }}>
                        {b.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {b.description && <p style={{ color: '#6b7280', fontSize: 12, marginTop: 2 }}>{b.description}</p>}
                    {b.link?.url && <p style={{ color: '#0d9488', fontSize: 11, marginTop: 2 }}>🔗 {b.link.url}</p>}
                  </div>
                </div>
                {/* Action buttons — stacked vertically for reliability */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  <button onClick={() => toggleActive(b)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: b.isActive ? '#fef2f2' : '#f0fdf4', color: b.isActive ? '#dc2626' : '#16a34a' }}>
                    {b.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button onClick={() => openEdit(b)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: '#eff6ff', color: '#2563eb' }}>
                    ✏️ Edit
                  </button>
                  <button onClick={() => deleteBanner(b._id)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: '#fef2f2', color: '#dc2626' }}>
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px 14px', borderBottom: '1px solid #f3f4f6' }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: '#111827', margin: 0 }}>{editingId ? '✏️ Edit Banner' : '➕ Add New Banner'}</h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#6b7280', padding: 4 }}>✕</button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <input
                  value={form.title}
                  onChange={e => setField('title', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  placeholder="e.g. Summer Sale Collection"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <input
                  value={form.description || ''}
                  onChange={e => setField('description', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  placeholder="Optional description"
                />
              </div>

              {/* Desktop Image */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                <label className="block text-sm font-semibold text-blue-800 mb-2">🖥️ Desktop Image URL</label>
                <input
                  value={form.desktopImage.url}
                  onChange={e => setField('desktopImage.url', e.target.value)}
                  className="w-full border border-blue-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-blue-400 bg-white"
                  placeholder="https://ik.imagekit.io/..."
                />
                {form.desktopImage.url && (
                  <div className="mt-2 rounded-lg overflow-hidden h-24 relative bg-gray-100">
                    <img src={form.desktopImage.url} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                <p className="text-blue-600 text-xs mt-1">Recommended: 1920×600px (wide banner)</p>
              </div>

              {/* Mobile Image */}
              <div className="bg-purple-50 border border-purple-100 rounded-xl p-4">
                <label className="block text-sm font-semibold text-purple-800 mb-2">📱 Mobile Image URL</label>
                <input
                  value={form.mobileImage.url}
                  onChange={e => setField('mobileImage.url', e.target.value)}
                  className="w-full border border-purple-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-400 bg-white"
                  placeholder="https://ik.imagekit.io/..."
                />
                {form.mobileImage.url && (
                  <div className="mt-2 rounded-lg overflow-hidden h-24 relative bg-gray-100">
                    <img src={form.mobileImage.url} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                <p className="text-purple-600 text-xs mt-1">Recommended: 600×800px (portrait banner)</p>
              </div>

              {/* Link */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Click Link URL</label>
                <input
                  value={form.link?.url || ''}
                  onChange={e => setField('link.url', e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  placeholder="e.g. /products?category=serum"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={e => setField('displayOrder', parseInt(e.target.value) || 0)}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={e => setField('isActive', e.target.checked)}
                      className="w-4 h-4 rounded accent-teal-600"
                    />
                    <span className="text-sm font-medium text-gray-700">Active (show on website)</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 border border-gray-200 text-gray-600 font-medium py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button
                onClick={saveBanner}
                disabled={saving}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50">
                {saving ? 'Saving...' : editingId ? 'Update Banner' : 'Create Banner'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
