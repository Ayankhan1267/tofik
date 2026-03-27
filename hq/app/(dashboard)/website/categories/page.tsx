'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

interface Category {
  _id: string
  name: string
  slug: string
  image: { url: string; altText?: string }
  displayOrder: number
  isActive: boolean
}

const EMPTY: Omit<Category, '_id'> = {
  name: '',
  slug: '',
  image: { url: '', altText: '' },
  displayOrder: 0,
  isActive: true,
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<Category, '_id'>>(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => { loadCategories() }, [])

  async function loadCategories() {
    setLoading(true)
    try {
      const res = await fetch('/api/categories')
      const data = await res.json()
      setCategories(data.categories || [])
    } catch { toast.error('Failed to load categories') }
    setLoading(false)
  }

  function openCreate() {
    setForm(EMPTY)
    setEditingId(null)
    setShowForm(true)
  }

  function openEdit(c: Category) {
    setForm({
      name: c.name,
      slug: c.slug,
      image: c.image || { url: '', altText: '' },
      displayOrder: c.displayOrder,
      isActive: c.isActive,
    })
    setEditingId(c._id)
    setShowForm(true)
  }

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    setForm(prev => ({
      ...prev,
      name,
      slug: editingId ? prev.slug : name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, ''),
    }))
  }

  async function saveCategory() {
    if (!form.name.trim() || !form.slug.trim()) { toast.error('Name and slug required'); return }
    if (!form.image.url.trim()) { toast.error('Image URL required'); return }

    setSaving(true)
    try {
      const url = editingId ? `/api/categories/${editingId}` : '/api/categories'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Save failed')
      } else {
        toast.success(editingId ? 'Category updated!' : 'Category created!')
        setShowForm(false)
        loadCategories()
      }
    } catch { toast.error('Save failed') }
    setSaving(false)
  }

  async function deleteCategory(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return
    try {
      await fetch(`/api/categories/${id}`, { method: 'DELETE' })
      toast.success('Category deleted')
      loadCategories()
    } catch { toast.error('Delete failed') }
  }

  async function seedDefaults() {
    const defaults = [
      { name: 'Cleanser', slug: 'cleanser', image: { url: 'https://rabtnaturals.com/posters/masoorcleansericon.png', altText: 'Cleanser' }, displayOrder: 1, isActive: true },
      { name: 'Serum', slug: 'serum', image: { url: 'https://rabtnaturals.com/posters/serumicon.png', altText: 'Serum' }, displayOrder: 2, isActive: true },
      { name: 'Moisturizer', slug: 'moisturizer', image: { url: 'https://rabtnaturals.com/posters/oatsmoisicon.png', altText: 'Moisturizer' }, displayOrder: 3, isActive: true },
      { name: 'Sunscreen', slug: 'sunscreen', image: { url: 'https://rabtnaturals.com/posters/oatssunscreenicon.png', altText: 'Sunscreen' }, displayOrder: 4, isActive: true },
      { name: 'Toner', slug: 'toner', image: { url: 'https://rabtnaturals.com/posters/moongtonericon.png', altText: 'Toner' }, displayOrder: 5, isActive: true },
    ]
    let added = 0
    for (const cat of defaults) {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cat),
      })
      if (res.ok) added++
    }
    toast.success(`Added ${added} default categories`)
    loadCategories()
  }

  async function toggleActive(c: Category) {
    try {
      await fetch(`/api/categories/${c._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !c.isActive }),
      })
      toast.success(`Category ${c.isActive ? 'hidden' : 'shown'}`)
      loadCategories()
    } catch { toast.error('Update failed') }
  }

  return (
    <div style={{ padding: '16px', maxWidth: 800, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>🏷️ Homepage Categories</h1>
        <p style={{ color: '#6b7280', fontSize: 13, marginTop: 4, marginBottom: 14 }}>Manage the category icons shown on the homepage</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button
            onClick={openCreate}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#0d9488', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 12px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            ➕ Add Category
          </button>
          <button
            onClick={seedDefaults}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 12px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            🔄 Restore Defaults
          </button>
        </div>
      </div>

      {/* Info */}
      <div style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
        <p style={{ color: '#92400e', fontSize: 13, margin: 0 }}>
          💡 <strong>Note:</strong> The slug must match the product category (e.g. <code>cleanser</code>, <code>serum</code>). Use square images (200×200px).
        </p>
      </div>

      {/* Category List */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
          <div style={{ width: 32, height: 32, border: '3px solid #e5e7eb', borderTopColor: '#0d9488', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        </div>
      ) : categories.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 16px', background: '#f9fafb', borderRadius: 16, border: '2px dashed #e5e7eb' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🏷️</div>
          <p style={{ color: '#6b7280', fontWeight: 600, marginBottom: 4 }}>No categories yet</p>
          <p style={{ color: '#9ca3af', fontSize: 13 }}>Click "Add Category" or "Restore Defaults" above</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {categories.map((c) => (
            <div key={c._id} style={{ background: '#fff', border: '1px solid #f3f4f6', borderRadius: 16, padding: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                {/* Image */}
                <div style={{ width: 56, height: 56, borderRadius: '50%', overflow: 'hidden', border: '2px solid #ccfbf1', flexShrink: 0, background: '#f0fdfa' }}>
                  {c.image?.url
                    ? <img src={c.image.url} alt={c.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📦</div>}
                </div>
                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>{c.name}</span>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: c.isActive ? '#dcfce7' : '#f3f4f6', color: c.isActive ? '#16a34a' : '#6b7280', fontWeight: 600 }}>
                      {c.isActive ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                  <p style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>slug: {c.slug} · Order: {c.displayOrder}</p>
                </div>
              </div>
              {/* Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <button onClick={() => openEdit(c)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: '#eff6ff', color: '#2563eb' }}>
                  ✏️ Edit
                </button>
                <button onClick={() => toggleActive(c)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: c.isActive ? '#fffbeb' : '#f0fdf4', color: c.isActive ? '#d97706' : '#16a34a' }}>
                  {c.isActive ? '👁 Hide' : '👁 Show'}
                </button>
                <button onClick={() => deleteCategory(c._id, c.name)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: '#fef2f2', color: '#dc2626' }}>
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0' }}>
          <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px 14px', borderBottom: '1px solid #f3f4f6' }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: '#111827', margin: 0 }}>{editingId ? '✏️ Edit Category' : '➕ Add Category'}</h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#6b7280', padding: 4 }}>✕</button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input
                  value={form.name}
                  onChange={e => handleNameChange(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  placeholder="e.g. Face Wash"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug * <span className="text-gray-400 font-normal">(matches product category)</span></label>
                <input
                  value={form.slug}
                  onChange={e => setForm(prev => ({ ...prev, slug: e.target.value.toLowerCase() }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-teal-400"
                  placeholder="e.g. face-wash"
                />
                <p className="text-xs text-gray-400 mt-1">Must match exact product category slug</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL *</label>
                <input
                  value={form.image.url}
                  onChange={e => setForm(prev => ({ ...prev, image: { ...prev.image, url: e.target.value } }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  placeholder="https://ik.imagekit.io/..."
                />
                {form.image.url && (
                  <div className="mt-2 w-16 h-16 rounded-full overflow-hidden border-2 border-teal-100">
                    <img src={form.image.url} alt="" className="w-full h-full object-cover" />
                  </div>
                )}
                <p className="text-xs text-gray-400 mt-1">Square image, e.g. 200×200px</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alt Text</label>
                <input
                  value={form.image.altText || ''}
                  onChange={e => setForm(prev => ({ ...prev, image: { ...prev.image, altText: e.target.value } }))}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  placeholder="e.g. Face Wash category"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={e => setForm(prev => ({ ...prev, displayOrder: parseInt(e.target.value) || 0 }))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-teal-400"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={e => setForm(prev => ({ ...prev, isActive: e.target.checked }))}
                      className="w-4 h-4 rounded accent-teal-600"
                    />
                    <span className="text-sm font-medium text-gray-700">Visible on site</span>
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
                onClick={saveCategory}
                disabled={saving}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-50">
                {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
