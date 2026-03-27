'use client'

import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

interface Variant { size: string; price: number; originalPrice: number; stock: number; sku: string; isDefault: boolean }
interface Ingredient { name: string; purpose: string; concentration: string; featured: boolean }
interface HowToStep { step: number; instruction: string }
interface FAQ { question: string; answer: string; order: number }
interface Product {
  _id?: string
  name: string; slug: string; category: string; subcategory: string; status: string; badges: string[]
  description: { short: string; long: string }
  seoTitle?: string; seoDescription?: string
  skinType: string[]; keyBenefits: string[]; skinConcerns: string[]
  images: { url: string; alt: string; isPrimary: boolean; order: number }[]
  variants: Variant[]
  ingredients: Ingredient[]
  keyIngredients: string[]
  howToUse: HowToStep[]
  faqs: FAQ[]
  attributes: Record<string, boolean>
}

const EMPTY_PRODUCT: Product = {
  name: '', slug: '', category: '', subcategory: '', status: 'active', badges: [],
  description: { short: '', long: '' },
  seoTitle: '', seoDescription: '',
  skinType: [], keyBenefits: [], skinConcerns: [],
  images: [],
  variants: [{ size: '', price: 0, originalPrice: 0, stock: 0, sku: '', isDefault: true }],
  ingredients: [],
  keyIngredients: [],
  howToUse: [],
  faqs: [],
  attributes: { paraben_free: true, sulfate_free: true, clinically_tested: true, cruelty_free: true, vegan: true, dermatologist_tested: false },
}

const CATEGORIES = ['cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen', 'face-wash', 'under-eye', 'other']
const STATUS_OPTIONS = ['active', 'inactive', 'draft', 'archived']
const BADGE_OPTIONS = ['bestseller', 'new-arrival', 'limited-edition', 'editor-choice', 'customer-favorite', 'trending']
const SKIN_TYPES = ['oily', 'dry', 'combination', 'sensitive', 'normal', 'all skin types']
const SKIN_CONCERNS_LIST = ['Acne', 'Pigmentation', 'Dullness', 'Dryness', 'Oiliness', 'Dark Spots', 'Anti-Aging', 'Pores', 'Redness', 'Uneven Tone']
const ATTR_LABELS: Record<string, string> = {
  paraben_free: '🚫 Paraben Free', sulfate_free: '🧪 Sulfate Free', clinically_tested: '🔬 Clinically Tested',
  cruelty_free: '🐰 Cruelty Free', vegan: '🌱 Vegan', dermatologist_tested: '👩‍⚕️ Dermatologist Tested',
}

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [form, setForm] = useState<Product>(EMPTY_PRODUCT)
  const [tab, setTab] = useState(0)
  const [saving, setSaving] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiInput, setAiInput] = useState({ keyIngredients: '', targetConcerns: '' })

  useEffect(() => { loadProducts() }, [])

  async function loadProducts() {
    setLoading(true)
    try {
      const res = await fetch('/api/products')
      const data = await res.json()
      setProducts(Array.isArray(data) ? data : [])
    } catch { toast.error('Failed to load products') }
    setLoading(false)
  }

  function openCreate() {
    setForm(EMPTY_PRODUCT)
    setEditId(null)
    setTab(0)
    setAiInput({ keyIngredients: '', targetConcerns: '' })
    setShowForm(true)
  }

  async function openEdit(id: string) {
    try {
      const res = await fetch(`/api/products/${id}`)
      const data = await res.json()
      setForm({
        name: data.name || '', slug: data.slug || '', category: data.category || '',
        subcategory: data.subcategory || '', status: data.status || 'active',
        badges: data.badges || [],
        description: { short: data.description?.short || data.description || '', long: data.description?.long || '' },
        seoTitle: data.seoTitle || '', seoDescription: data.seoDescription || '',
        skinType: data.skinType || [], keyBenefits: data.keyBenefits || [],
        skinConcerns: data.skinConcerns || [],
        images: data.images?.map((img: any, i: number) => typeof img === 'string'
          ? { url: img, alt: data.name, isPrimary: i === 0, order: i }
          : { url: img.url || '', alt: img.alt || '', isPrimary: img.isPrimary || false, order: img.order || i }
        ) || [],
        variants: data.variants?.map((v: any) => ({
          size: v.size || '', sku: v.sku || '', isDefault: v.isDefault || false,
          price: v.price?.discounted || v.price || 0,
          originalPrice: v.price?.original || v.originalPrice || 0,
          stock: v.stock || 0,
        })) || [{ size: '', price: 0, originalPrice: 0, stock: 0, sku: '', isDefault: true }],
        ingredients: data.ingredients || [],
        keyIngredients: data.keyIngredients || [],
        howToUse: data.howToUse || [],
        faqs: data.faqs || [],
        attributes: data.attributes || EMPTY_PRODUCT.attributes,
      })
      setAiInput({
        keyIngredients: (data.keyIngredients || []).join(', '),
        targetConcerns: (data.skinConcerns || []).join(', '),
      })
      setEditId(id)
      setTab(0)
      setShowForm(true)
    } catch { toast.error('Failed to load product') }
  }

  async function deleteProduct(id: string, name: string) {
    if (!confirm(`Delete "${name}"?`)) return
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' })
      toast.success('Deleted')
      loadProducts()
    } catch { toast.error('Delete failed') }
  }

  async function runAI() {
    if (!form.name) { toast.error('Enter product name first'); return }
    setAiLoading(true)
    try {
      const res = await fetch('/api/ai/generate-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name, category: form.category,
          keyIngredients: aiInput.keyIngredients,
          targetConcerns: aiInput.targetConcerns,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setForm(prev => ({
        ...prev,
        description: { short: data.shortDescription || prev.description.short, long: data.longDescription || prev.description.long },
        seoTitle: data.seoTitle || prev.seoTitle,
        seoDescription: data.seoDescription || prev.seoDescription,
        keyBenefits: data.keyBenefits || prev.keyBenefits,
        skinConcerns: data.skinConcerns || prev.skinConcerns,
        skinType: data.skinType || prev.skinType,
        ingredients: data.ingredients || prev.ingredients,
        keyIngredients: data.keyIngredients || prev.keyIngredients,
        howToUse: data.howToUse || prev.howToUse,
        faqs: data.faqs || prev.faqs,
        attributes: data.attributes || prev.attributes,
      }))
      toast.success('AI content generated!')
    } catch (e: any) { toast.error(e.message || 'AI failed') }
    setAiLoading(false)
  }

  async function save() {
    if (!form.name.trim()) { toast.error('Name required'); return }
    if (!form.slug.trim()) { toast.error('Slug required'); return }
    setSaving(true)
    try {
      // Format variants for MongoDB schema
      const variants = form.variants.map(v => ({
        size: v.size, sku: v.sku, isDefault: v.isDefault, stock: v.stock,
        price: { original: v.originalPrice, discounted: v.price, currency: 'INR' },
        weight: 0, slug: slugify(form.name + '-' + v.size),
      }))
      const body = {
        ...form,
        variants,
        description: { short: form.description.short, long: form.description.long },
        basePrice: form.variants[0]?.originalPrice || 0,
      }
      const url = editId ? `/api/products/${editId}` : '/api/products'
      const method = editId ? 'PUT' : 'POST'
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(editId ? 'Product updated!' : 'Product created!')
      setShowForm(false)
      loadProducts()
    } catch (e: any) { toast.error(e.message || 'Save failed') }
    setSaving(false)
  }

  const filtered = products.filter(p => {
    const q = search.toLowerCase()
    const matchSearch = !q || p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q)
    const matchCat = catFilter === 'all' || p.category === catFilter
    return matchSearch && matchCat
  })

  const TABS = ['Basic', 'Description & SEO', 'Variants', 'Images', 'Ingredients', 'How to Use', 'FAQs', 'Attributes']

  return (
    <div style={{ padding: 16, maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827', margin: 0 }}>🛍️ Product Management</h1>
        <p style={{ color: '#6b7280', fontSize: 13, marginTop: 4, marginBottom: 14 }}>Create and manage store products with AI-powered content generation</p>
        <button
          onClick={openCreate}
          style={{ background: '#0d9488', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer', width: '100%' }}>
          ➕ Add New Product
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search products..."
          style={{ flex: 1, minWidth: 140, border: '1px solid #e5e7eb', borderRadius: 10, padding: '8px 12px', fontSize: 13 }}
        />
        <select
          value={catFilter} onChange={e => setCatFilter(e.target.value)}
          style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: '8px 12px', fontSize: 13, background: '#fff' }}>
          <option value="all">All Categories</option>
          {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {/* Product List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px 0', color: '#9ca3af' }}>Loading products...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 16px', background: '#f9fafb', borderRadius: 16, border: '2px dashed #e5e7eb' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🛍️</div>
          <p style={{ color: '#6b7280', fontWeight: 600 }}>No products found</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(p => (
            <div key={p._id} style={{ background: '#fff', border: '1px solid #f3f4f6', borderRadius: 16, padding: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 10 }}>
                {p.image && (
                  <img src={p.image} alt={p.name} style={{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover', border: '1px solid #e5e7eb', flexShrink: 0 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>{p.name}</span>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: p.status === 'active' ? '#dcfce7' : '#f3f4f6', color: p.status === 'active' ? '#16a34a' : '#6b7280', fontWeight: 600 }}>
                      {p.status}
                    </span>
                    {p.badges?.map((b: string) => (
                      <span key={b} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 20, background: '#fef3c7', color: '#92400e', fontWeight: 600 }}>{b}</span>
                    ))}
                  </div>
                  <p style={{ color: '#9ca3af', fontSize: 12, marginTop: 2 }}>
                    {p.category} · ₹{p.price || 0} · {p.stock || 0} in stock
                  </p>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button onClick={() => openEdit(p._id)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: '#eff6ff', color: '#2563eb' }}>
                  ✏️ Edit
                </button>
                <button onClick={() => deleteProduct(p._id, p.name)} style={{ padding: '9px 4px', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600, background: '#fef2f2', color: '#dc2626' }}>
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
          <div style={{ background: '#fff', borderRadius: '20px 20px 0 0', width: '100%', maxWidth: 640, maxHeight: '95vh', overflowY: 'auto' }}>
            {/* Modal header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px 14px', borderBottom: '1px solid #f3f4f6', position: 'sticky', top: 0, background: '#fff', zIndex: 10 }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, color: '#111827', margin: 0 }}>
                {editId ? '✏️ Edit Product' : '➕ New Product'}
              </h2>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#6b7280' }}>✕</button>
            </div>

            {/* AI Section */}
            <div style={{ background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)', border: '1px solid #a7f3d0', borderRadius: 14, margin: '16px 20px', padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
                <span style={{ fontSize: 18 }}>🤖</span>
                <span style={{ fontWeight: 700, fontSize: 14, color: '#065f46' }}>AI Content Generator</span>
                <span style={{ fontSize: 11, background: '#d1fae5', color: '#065f46', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>GPT-4o</span>
              </div>
              <p style={{ fontSize: 12, color: '#047857', marginBottom: 10 }}>
                Fill product name & category below, then let AI generate descriptions, ingredients, FAQs, how-to steps and more.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 10 }}>
                <input
                  value={aiInput.keyIngredients}
                  onChange={e => setAiInput(p => ({ ...p, keyIngredients: e.target.value }))}
                  placeholder="Key ingredients (e.g. Masoor Dal, Niacinamide, Vitamin C)"
                  style={{ border: '1px solid #a7f3d0', borderRadius: 8, padding: '8px 10px', fontSize: 12 }}
                />
                <input
                  value={aiInput.targetConcerns}
                  onChange={e => setAiInput(p => ({ ...p, targetConcerns: e.target.value }))}
                  placeholder="Target concerns (e.g. Acne, Pigmentation, Dullness)"
                  style={{ border: '1px solid #a7f3d0', borderRadius: 8, padding: '8px 10px', fontSize: 12 }}
                />
              </div>
              <button
                onClick={runAI}
                disabled={aiLoading}
                style={{ background: aiLoading ? '#6ee7b7' : '#10b981', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 700, cursor: aiLoading ? 'default' : 'pointer', width: '100%' }}>
                {aiLoading ? '⏳ Generating...' : '✨ Generate AI Content'}
              </button>
            </div>

            {/* Tab Navigation */}
            <div style={{ overflowX: 'auto', padding: '0 20px' }}>
              <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid #e5e7eb', paddingBottom: 0, minWidth: 'max-content' }}>
                {TABS.map((t, i) => (
                  <button
                    key={t}
                    onClick={() => setTab(i)}
                    style={{
                      padding: '8px 12px', fontSize: 12, fontWeight: tab === i ? 700 : 500,
                      color: tab === i ? '#0d9488' : '#6b7280',
                      borderBottom: tab === i ? '2px solid #0d9488' : '2px solid transparent',
                      background: 'none', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
                    }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div style={{ padding: '16px 20px' }}>

              {/* Tab 0: Basic */}
              {tab === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <Field label="Product Name *">
                    <input value={form.name}
                      onChange={e => setForm(p => ({ ...p, name: e.target.value, slug: editId ? p.slug : slugify(e.target.value) }))}
                      placeholder="e.g. Masoor Glow Face Wash" style={inputStyle} />
                  </Field>
                  <Field label="Slug *">
                    <input value={form.slug}
                      onChange={e => setForm(p => ({ ...p, slug: e.target.value.toLowerCase() }))}
                      placeholder="e.g. masoor-glow-face-wash" style={{ ...inputStyle, fontFamily: 'monospace' }} />
                  </Field>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <Field label="Category">
                      <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))} style={inputStyle}>
                        <option value="">Select</option>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </Field>
                    <Field label="Status">
                      <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} style={inputStyle}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Field label="Subcategory">
                    <input value={form.subcategory} onChange={e => setForm(p => ({ ...p, subcategory: e.target.value }))}
                      placeholder="e.g. Brightening" style={inputStyle} />
                  </Field>
                  <Field label="Badges">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {BADGE_OPTIONS.map(b => (
                        <button key={b} type="button"
                          onClick={() => setForm(p => ({ ...p, badges: p.badges.includes(b) ? p.badges.filter(x => x !== b) : [...p.badges, b] }))}
                          style={{ padding: '5px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: 'none', background: form.badges.includes(b) ? '#0d9488' : '#f3f4f6', color: form.badges.includes(b) ? '#fff' : '#374151' }}>
                          {b}
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Skin Type">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {SKIN_TYPES.map(t => (
                        <button key={t} type="button"
                          onClick={() => setForm(p => ({ ...p, skinType: p.skinType.includes(t) ? p.skinType.filter(x => x !== t) : [...p.skinType, t] }))}
                          style={{ padding: '5px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: 'none', background: form.skinType.includes(t) ? '#0197a6' : '#f3f4f6', color: form.skinType.includes(t) ? '#fff' : '#374151' }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </Field>
                  <Field label="Skin Concerns">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {SKIN_CONCERNS_LIST.map(c => (
                        <button key={c} type="button"
                          onClick={() => setForm(p => ({ ...p, skinConcerns: p.skinConcerns.includes(c) ? p.skinConcerns.filter(x => x !== c) : [...p.skinConcerns, c] }))}
                          style={{ padding: '5px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: 'none', background: form.skinConcerns.includes(c) ? '#7c3aed' : '#f3f4f6', color: form.skinConcerns.includes(c) ? '#fff' : '#374151' }}>
                          {c}
                        </button>
                      ))}
                    </div>
                    <input
                      placeholder="Or type custom concern and press Enter"
                      onKeyDown={e => { if (e.key === 'Enter') { const v = (e.target as HTMLInputElement).value.trim(); if (v) { setForm(p => ({ ...p, skinConcerns: [...p.skinConcerns, v] })); (e.target as HTMLInputElement).value = '' } } }}
                      style={{ ...inputStyle, marginTop: 6 }} />
                  </Field>
                  <Field label="Key Benefits (one per line)">
                    <textarea
                      value={form.keyBenefits.join('\n')}
                      onChange={e => setForm(p => ({ ...p, keyBenefits: e.target.value.split('\n').filter(Boolean) }))}
                      rows={4} placeholder="Deep cleansing&#10;Pore minimizing&#10;Oil control" style={textareaStyle} />
                  </Field>
                </div>
              )}

              {/* Tab 1: Description & SEO */}
              {tab === 1 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <Field label="Short Description (120 chars max)">
                    <textarea value={form.description.short}
                      onChange={e => setForm(p => ({ ...p, description: { ...p.description, short: e.target.value } }))}
                      rows={2} placeholder="Compelling 1-2 sentence product tagline" style={textareaStyle} />
                    <p style={{ fontSize: 11, color: form.description.short.length > 120 ? '#dc2626' : '#9ca3af', marginTop: 2 }}>
                      {form.description.short.length}/120
                    </p>
                  </Field>
                  <Field label="Long Description">
                    <textarea value={form.description.long}
                      onChange={e => setForm(p => ({ ...p, description: { ...p.description, long: e.target.value } }))}
                      rows={8} placeholder="Full product description for the product page" style={textareaStyle} />
                  </Field>
                  <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 14 }}>
                    <p style={{ fontWeight: 700, fontSize: 13, color: '#111827', marginBottom: 10 }}>🔍 SEO Metadata</p>
                    <Field label="SEO Title (60 chars max)">
                      <input value={form.seoTitle || ''}
                        onChange={e => setForm(p => ({ ...p, seoTitle: e.target.value }))}
                        placeholder="Best Masoor Dal Face Wash | Rabt Naturals" style={inputStyle} />
                      <p style={{ fontSize: 11, color: (form.seoTitle?.length || 0) > 60 ? '#dc2626' : '#9ca3af', marginTop: 2 }}>
                        {form.seoTitle?.length || 0}/60
                      </p>
                    </Field>
                    <Field label="SEO Description (160 chars max)">
                      <textarea value={form.seoDescription || ''}
                        onChange={e => setForm(p => ({ ...p, seoDescription: e.target.value }))}
                        rows={3} placeholder="Meta description for Google search results" style={textareaStyle} />
                      <p style={{ fontSize: 11, color: (form.seoDescription?.length || 0) > 160 ? '#dc2626' : '#9ca3af', marginTop: 2 }}>
                        {form.seoDescription?.length || 0}/160
                      </p>
                    </Field>
                  </div>
                </div>
              )}

              {/* Tab 2: Variants & Pricing */}
              {tab === 2 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {form.variants.map((v, i) => (
                    <div key={i} style={{ background: '#f9fafb', borderRadius: 12, padding: 12, border: '1px solid #e5e7eb' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>Variant {i + 1}</span>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          <label style={{ fontSize: 12, color: '#6b7280', cursor: 'pointer' }}>
                            <input type="radio" name="defaultVariant" checked={v.isDefault}
                              onChange={() => setForm(p => ({ ...p, variants: p.variants.map((vv, ii) => ({ ...vv, isDefault: ii === i })) }))} />
                            {' '}Default
                          </label>
                          {form.variants.length > 1 && (
                            <button type="button" onClick={() => setForm(p => ({ ...p, variants: p.variants.filter((_, ii) => ii !== i) }))}
                              style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, padding: '2px 8px', fontSize: 11, cursor: 'pointer' }}>
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <Field label="Size">
                          <input value={v.size} onChange={e => setForm(p => ({ ...p, variants: p.variants.map((vv, ii) => ii === i ? { ...vv, size: e.target.value } : vv) }))}
                            placeholder="e.g. 100ml" style={inputStyle} />
                        </Field>
                        <Field label="SKU">
                          <input value={v.sku} onChange={e => setForm(p => ({ ...p, variants: p.variants.map((vv, ii) => ii === i ? { ...vv, sku: e.target.value } : vv) }))}
                            placeholder="e.g. MG-FW-100" style={inputStyle} />
                        </Field>
                        <Field label="MRP (₹)">
                          <input type="number" value={v.originalPrice} onChange={e => setForm(p => ({ ...p, variants: p.variants.map((vv, ii) => ii === i ? { ...vv, originalPrice: +e.target.value } : vv) }))}
                            style={inputStyle} />
                        </Field>
                        <Field label="Selling Price (₹)">
                          <input type="number" value={v.price} onChange={e => setForm(p => ({ ...p, variants: p.variants.map((vv, ii) => ii === i ? { ...vv, price: +e.target.value } : vv) }))}
                            style={inputStyle} />
                        </Field>
                        <Field label="Stock">
                          <input type="number" value={v.stock} onChange={e => setForm(p => ({ ...p, variants: p.variants.map((vv, ii) => ii === i ? { ...vv, stock: +e.target.value } : vv) }))}
                            style={inputStyle} />
                        </Field>
                        {v.originalPrice > 0 && v.price > 0 && (
                          <Field label="Discount">
                            <div style={{ padding: '8px 10px', background: '#dcfce7', borderRadius: 8, fontSize: 13, fontWeight: 700, color: '#16a34a' }}>
                              {Math.round((1 - v.price / v.originalPrice) * 100)}% OFF
                            </div>
                          </Field>
                        )}
                      </div>
                    </div>
                  ))}
                  <button type="button"
                    onClick={() => setForm(p => ({ ...p, variants: [...p.variants, { size: '', price: 0, originalPrice: 0, stock: 0, sku: '', isDefault: false }] }))}
                    style={{ background: '#f0fdf4', color: '#16a34a', border: '1px dashed #86efac', borderRadius: 10, padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    + Add Variant
                  </button>
                </div>
              )}

              {/* Tab 3: Images */}
              {tab === 3 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {form.images.map((img, i) => (
                    <div key={i} style={{ background: '#f9fafb', borderRadius: 12, padding: 12, border: '1px solid #e5e7eb', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      {img.url && <img src={img.url} alt="" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <input value={img.url}
                          onChange={e => setForm(p => ({ ...p, images: p.images.map((ii, idx) => idx === i ? { ...ii, url: e.target.value } : ii) }))}
                          placeholder="Image URL" style={inputStyle} />
                        <input value={img.alt}
                          onChange={e => setForm(p => ({ ...p, images: p.images.map((ii, idx) => idx === i ? { ...ii, alt: e.target.value } : ii) }))}
                          placeholder="Alt text" style={inputStyle} />
                        <div style={{ display: 'flex', gap: 8 }}>
                          <label style={{ fontSize: 12, cursor: 'pointer' }}>
                            <input type="radio" name="primaryImg" checked={img.isPrimary}
                              onChange={() => setForm(p => ({ ...p, images: p.images.map((ii, idx) => ({ ...ii, isPrimary: idx === i })) }))} />
                            {' '}Primary
                          </label>
                          <button type="button" onClick={() => setForm(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))}
                            style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, padding: '2px 8px', fontSize: 11, cursor: 'pointer' }}>
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  <button type="button"
                    onClick={() => setForm(p => ({ ...p, images: [...p.images, { url: '', alt: p.name, isPrimary: p.images.length === 0, order: p.images.length }] }))}
                    style={{ background: '#f0f9ff', color: '#0369a1', border: '1px dashed #7dd3fc', borderRadius: 10, padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    + Add Image URL
                  </button>
                </div>
              )}

              {/* Tab 4: Ingredients */}
              {tab === 4 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <Field label="Key Ingredients (comma separated)">
                    <input value={form.keyIngredients.join(', ')}
                      onChange={e => setForm(p => ({ ...p, keyIngredients: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                      placeholder="Masoor Dal Extract, Niacinamide, Vitamin C" style={inputStyle} />
                  </Field>
                  <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: 10 }}>
                    <p style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Detailed Ingredients</p>
                    {form.ingredients.map((ing, i) => (
                      <div key={i} style={{ background: '#f9fafb', borderRadius: 12, padding: 12, marginBottom: 8, border: '1px solid #e5e7eb' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 6 }}>
                          <Field label="Name">
                            <input value={ing.name}
                              onChange={e => setForm(p => ({ ...p, ingredients: p.ingredients.map((ii, idx) => idx === i ? { ...ii, name: e.target.value } : ii) }))}
                              style={inputStyle} />
                          </Field>
                          <Field label="Concentration">
                            <input value={ing.concentration}
                              onChange={e => setForm(p => ({ ...p, ingredients: p.ingredients.map((ii, idx) => idx === i ? { ...ii, concentration: e.target.value } : ii) }))}
                              placeholder="e.g. 2%" style={inputStyle} />
                          </Field>
                        </div>
                        <Field label="Purpose (what it does)">
                          <textarea value={ing.purpose} rows={2}
                            onChange={e => setForm(p => ({ ...p, ingredients: p.ingredients.map((ii, idx) => idx === i ? { ...ii, purpose: e.target.value } : ii) }))}
                            style={textareaStyle} />
                        </Field>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                          <label style={{ fontSize: 12, cursor: 'pointer' }}>
                            <input type="checkbox" checked={ing.featured}
                              onChange={e => setForm(p => ({ ...p, ingredients: p.ingredients.map((ii, idx) => idx === i ? { ...ii, featured: e.target.checked } : ii) }))} />
                            {' '}Featured
                          </label>
                          <button type="button" onClick={() => setForm(p => ({ ...p, ingredients: p.ingredients.filter((_, idx) => idx !== i) }))}
                            style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, padding: '2px 8px', fontSize: 11, cursor: 'pointer' }}>
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                    <button type="button"
                      onClick={() => setForm(p => ({ ...p, ingredients: [...p.ingredients, { name: '', purpose: '', concentration: '', featured: false }] }))}
                      style={{ background: '#fef9c3', color: '#713f12', border: '1px dashed #fde047', borderRadius: 10, padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer', width: '100%' }}>
                      + Add Ingredient
                    </button>
                  </div>
                </div>
              )}

              {/* Tab 5: How to Use */}
              {tab === 5 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {form.howToUse.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#0d9488', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, flexShrink: 0, marginTop: 6 }}>
                        {i + 1}
                      </div>
                      <textarea value={s.instruction} rows={2}
                        onChange={e => setForm(p => ({ ...p, howToUse: p.howToUse.map((ss, ii) => ii === i ? { ...ss, instruction: e.target.value } : ss) }))}
                        placeholder="Step instruction" style={{ ...textareaStyle, flex: 1 }} />
                      <button type="button" onClick={() => setForm(p => ({ ...p, howToUse: p.howToUse.filter((_, ii) => ii !== i) }))}
                        style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, padding: '6px', fontSize: 14, cursor: 'pointer', marginTop: 4 }}>
                        ✕
                      </button>
                    </div>
                  ))}
                  <button type="button"
                    onClick={() => setForm(p => ({ ...p, howToUse: [...p.howToUse, { step: p.howToUse.length + 1, instruction: '' }] }))}
                    style={{ background: '#f0fdf4', color: '#16a34a', border: '1px dashed #86efac', borderRadius: 10, padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    + Add Step
                  </button>
                </div>
              )}

              {/* Tab 6: FAQs */}
              {tab === 6 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {form.faqs.map((faq, i) => (
                    <div key={i} style={{ background: '#f9fafb', borderRadius: 12, padding: 12, border: '1px solid #e5e7eb' }}>
                      <Field label={`Q${i + 1}`}>
                        <input value={faq.question}
                          onChange={e => setForm(p => ({ ...p, faqs: p.faqs.map((ff, ii) => ii === i ? { ...ff, question: e.target.value } : ff) }))}
                          placeholder="Question" style={inputStyle} />
                      </Field>
                      <Field label="Answer">
                        <textarea value={faq.answer} rows={3}
                          onChange={e => setForm(p => ({ ...p, faqs: p.faqs.map((ff, ii) => ii === i ? { ...ff, answer: e.target.value } : ff) }))}
                          placeholder="Answer" style={textareaStyle} />
                      </Field>
                      <button type="button" onClick={() => setForm(p => ({ ...p, faqs: p.faqs.filter((_, ii) => ii !== i) }))}
                        style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 11, cursor: 'pointer' }}>
                        Remove
                      </button>
                    </div>
                  ))}
                  <button type="button"
                    onClick={() => setForm(p => ({ ...p, faqs: [...p.faqs, { question: '', answer: '', order: p.faqs.length + 1 }] }))}
                    style={{ background: '#fdf4ff', color: '#7e22ce', border: '1px dashed #d8b4fe', borderRadius: 10, padding: '10px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                    + Add FAQ
                  </button>
                </div>
              )}

              {/* Tab 7: Attributes */}
              {tab === 7 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 6 }}>These will show as trust badges on the product page.</p>
                  {Object.entries(ATTR_LABELS).map(([key, label]) => (
                    <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', background: form.attributes[key] ? '#f0fdfa' : '#f9fafb', border: `1px solid ${form.attributes[key] ? '#a7f3d0' : '#e5e7eb'}`, borderRadius: 10, padding: '12px 14px' }}>
                      <input type="checkbox" checked={!!form.attributes[key]}
                        onChange={e => setForm(p => ({ ...p, attributes: { ...p.attributes, [key]: e.target.checked } }))} />
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{label}</span>
                    </label>
                  ))}
                </div>
              )}

            </div>

            {/* Footer */}
            <div style={{ display: 'flex', gap: 10, padding: '14px 20px', borderTop: '1px solid #f3f4f6', position: 'sticky', bottom: 0, background: '#fff' }}>
              <button onClick={() => setShowForm(false)}
                style={{ flex: 1, border: '1px solid #e5e7eb', background: '#fff', color: '#374151', borderRadius: 12, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={save} disabled={saving}
                style={{ flex: 2, background: saving ? '#9ca3af' : '#0d9488', color: '#fff', border: 'none', borderRadius: 12, padding: '12px', fontSize: 14, fontWeight: 700, cursor: saving ? 'default' : 'pointer' }}>
                {saving ? 'Saving...' : editId ? '✓ Update Product' : '✓ Create Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', border: '1px solid #e5e7eb', borderRadius: 10, padding: '8px 10px',
  fontSize: 13, outline: 'none', boxSizing: 'border-box',
}
const textareaStyle: React.CSSProperties = {
  width: '100%', border: '1px solid #e5e7eb', borderRadius: 10, padding: '8px 10px',
  fontSize: 13, outline: 'none', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit',
}
