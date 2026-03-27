'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const C = { teal: '#0197a6', dark: '#1A2E2B', mu: '#6B7280', border: '#E5E7EB', bg: '#FAFAF8', red: '#EF4444', green: '#10B981' }

const OFFER_TYPES = [
  { value: 'buy_x_get_y',       label: '🛍️ Buy X Get Y Free',    desc: 'e.g. Buy 2 Get 1 Free' },
  { value: 'free_gift',         label: '🎁 Free Gift',            desc: 'Surprise gift with every order' },
  { value: 'prepaid_discount',  label: '💳 Prepaid Discount',     desc: 'Extra off on online payment' },
  { value: 'cod_advance',       label: '🚚 COD Advance',          desc: 'Collect advance for COD orders' },
]

const EMPTY: any = {
  name: '', type: 'buy_x_get_y', isActive: true, description: '',
  buyQty: 2, getQty: 1,
  giftName: '', giftDescription: '', giftValue: 0, giftImage: '',
  discountType: 'percent', discountValue: 5, label: '',
  advanceAmount: 59, advanceLabel: 'Pay ₹59 now, rest on delivery',
  minOrderAmount: 0, startDate: '', endDate: '',
}

function Modal({ initial, onClose, onSave }: { initial?: any; onClose: () => void; onSave: (d: any) => void }) {
  const [form, setForm] = useState<any>(initial || EMPTY)
  const [saving, setSaving] = useState(false)
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name || !form.type) { toast.error('Name and type required'); return }
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  const inp = (style?: any) => ({ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' as any, ...style })
  const lbl = (text: string) => <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>{text}</label>

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: 28, width: '100%', maxWidth: 520, maxHeight: '92vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: C.dark }}>{initial?._id ? 'Edit Offer' : 'Create Offer'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: C.mu }}>×</button>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          {/* Name */}
          <div>{lbl('Offer Name *')}<input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Buy 2 Get 1 Free" style={inp()} /></div>

          {/* Type */}
          <div>
            {lbl('Offer Type *')}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {OFFER_TYPES.map(t => (
                <button key={t.value} onClick={() => set('type', t.value)}
                  style={{ padding: '10px 12px', border: `2px solid ${form.type === t.value ? C.teal : C.border}`, borderRadius: 10, background: form.type === t.value ? `${C.teal}08` : '#fff', cursor: 'pointer', textAlign: 'left' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: form.type === t.value ? C.teal : C.dark }}>{t.label}</div>
                  <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{t.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Type-specific fields */}
          {form.type === 'buy_x_get_y' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>{lbl('Buy Quantity')}<input type="number" value={form.buyQty} onChange={e => set('buyQty', +e.target.value)} style={inp()} /></div>
              <div>{lbl('Get Quantity (Free)')}<input type="number" value={form.getQty} onChange={e => set('getQty', +e.target.value)} style={inp()} /></div>
            </div>
          )}

          {form.type === 'free_gift' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <div>{lbl('Gift Name')}<input value={form.giftName} onChange={e => set('giftName', e.target.value)} placeholder="e.g. Surprise Gift" style={inp()} /></div>
              <div>{lbl('Gift Description')}<input value={form.giftDescription} onChange={e => set('giftDescription', e.target.value)} placeholder="Short description" style={inp()} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>{lbl('Gift Value (₹)')}<input type="number" value={form.giftValue} onChange={e => set('giftValue', +e.target.value)} style={inp()} /></div>
                <div>{lbl('Gift Image URL')}<input value={form.giftImage} onChange={e => set('giftImage', e.target.value)} placeholder="https://..." style={inp()} /></div>
              </div>
            </div>
          )}

          {form.type === 'prepaid_discount' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  {lbl('Discount Type')}
                  <select value={form.discountType} onChange={e => set('discountType', e.target.value)} style={inp()}>
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>{lbl(`Discount Value (${form.discountType === 'percent' ? '%' : '₹'})`)}<input type="number" value={form.discountValue} onChange={e => set('discountValue', +e.target.value)} style={inp()} /></div>
              </div>
              <div>{lbl('Label (shown on checkout)')}<input value={form.label} onChange={e => set('label', e.target.value)} placeholder="e.g. Extra 5% off on online payment" style={inp()} /></div>
            </div>
          )}

          {form.type === 'cod_advance' && (
            <div style={{ display: 'grid', gap: 12 }}>
              <div>{lbl('Advance Amount (₹)')}<input type="number" value={form.advanceAmount} onChange={e => set('advanceAmount', +e.target.value)} style={inp()} /></div>
              <div>{lbl('Label (shown on checkout)')}<input value={form.advanceLabel} onChange={e => set('advanceLabel', e.target.value)} placeholder="e.g. Pay ₹59 now, rest on delivery" style={inp()} /></div>
            </div>
          )}

          {/* Description */}
          <div>{lbl('Description (optional)')}<input value={form.description} onChange={e => set('description', e.target.value)} placeholder="Internal note or shown to customer" style={inp()} /></div>

          {/* Conditions */}
          <div style={{ background: C.bg, borderRadius: 12, padding: 16 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: C.mu, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Conditions</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div>{lbl('Min Order (₹)')}<input type="number" value={form.minOrderAmount} onChange={e => set('minOrderAmount', +e.target.value)} style={inp()} /></div>
              <div>{lbl('Start Date')}<input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} style={inp()} /></div>
              <div>{lbl('End Date')}<input type="date" value={form.endDate} onChange={e => set('endDate', e.target.value)} style={inp()} /></div>
            </div>
          </div>

          {/* Active toggle */}
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <div onClick={() => set('isActive', !form.isActive)}
              style={{ width: 44, height: 24, borderRadius: 12, background: form.isActive ? C.teal : '#D1D5DB', position: 'relative', transition: 'background 0.2s', cursor: 'pointer', flexShrink: 0 }}>
              <div style={{ position: 'absolute', top: 2, left: form.isActive ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
            </div>
            <span style={{ fontSize: 13, fontWeight: 600, color: C.dark }}>Active</span>
          </label>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '11px 0', border: `1px solid ${C.border}`, borderRadius: 10, background: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', color: C.mu }}>Cancel</button>
          <button onClick={handleSave} disabled={saving} style={{ flex: 2, padding: '11px 0', border: 'none', borderRadius: 10, background: C.teal, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', opacity: saving ? 0.6 : 1 }}>
            {saving ? 'Saving…' : (initial?._id ? 'Update Offer' : 'Create Offer')}
          </button>
        </div>
      </div>
    </div>
  )
}

const TYPE_META: Record<string, { emoji: string; color: string; bg: string }> = {
  buy_x_get_y:      { emoji: '🛍️', color: '#2563EB', bg: '#EFF6FF' },
  free_gift:        { emoji: '🎁', color: '#D97706', bg: '#FFFBEB' },
  prepaid_discount: { emoji: '💳', color: '#059669', bg: '#ECFDF5' },
  cod_advance:      { emoji: '🚚', color: '#7C3AED', bg: '#F5F3FF' },
}

export default function OffersPage() {
  const [offers, setOffers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<any>(null) // null | 'new' | offer obj

  const load = async () => {
    setLoading(true)
    const r = await fetch('/api/offers')
    const d = await r.json()
    setOffers(Array.isArray(d) ? d : [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSave = async (data: any) => {
    try {
      if (data._id) {
        await fetch('/api/offers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        toast.success('Offer updated')
      } else {
        await fetch('/api/offers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        toast.success('Offer created')
      }
      setModal(null)
      load()
    } catch { toast.error('Failed to save') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this offer?')) return
    await fetch(`/api/offers?id=${id}`, { method: 'DELETE' })
    toast.success('Deleted')
    load()
  }

  const handleToggle = async (offer: any) => {
    await fetch('/api/offers', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...offer, isActive: !offer.isActive }) })
    load()
  }

  const describeOffer = (o: any) => {
    if (o.type === 'buy_x_get_y') return `Buy ${o.buyQty} Get ${o.getQty} Free`
    if (o.type === 'free_gift') return `Free gift: ${o.giftName || 'Surprise'} worth ₹${o.giftValue || 0}`
    if (o.type === 'prepaid_discount') return `${o.discountValue}${o.discountType === 'percent' ? '%' : '₹'} off on prepaid${o.label ? ` · ${o.label}` : ''}`
    if (o.type === 'cod_advance') return `₹${o.advanceAmount} COD advance · ${o.advanceLabel || ''}`
    return ''
  }

  return (
    <div style={{ padding: 28, background: C.bg, minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: C.dark, margin: 0 }}>Offers & Promotions</h1>
          <p style={{ fontSize: 13, color: C.mu, margin: '4px 0 0' }}>Manage Buy X Get Y, Free Gifts, Prepaid & COD offers</p>
        </div>
        <button onClick={() => setModal('new')}
          style={{ background: C.teal, color: '#fff', border: 'none', borderRadius: 12, padding: '10px 20px', fontWeight: 700, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
          + New Offer
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        {OFFER_TYPES.map(t => {
          const count = offers.filter(o => o.type === t.value).length
          const active = offers.filter(o => o.type === t.value && o.isActive).length
          const m = TYPE_META[t.value]
          return (
            <div key={t.value} style={{ background: '#fff', borderRadius: 16, padding: '16px 20px', border: `1px solid ${C.border}` }}>
              <div style={{ fontSize: 22, marginBottom: 6 }}>{m.emoji}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: C.dark }}>{active}<span style={{ fontSize: 13, color: C.mu, fontWeight: 400 }}>/{count}</span></div>
              <div style={{ fontSize: 12, color: C.mu }}>{t.label.replace(/^.+? /, '')}</div>
              <div style={{ fontSize: 11, color: C.green, fontWeight: 600, marginTop: 3 }}>{active} active</div>
            </div>
          )
        })}
      </div>

      {/* Offer cards */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: C.mu }}>Loading…</div>
      ) : offers.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, background: '#fff', borderRadius: 20, border: `2px dashed ${C.border}` }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎁</div>
          <p style={{ fontSize: 16, fontWeight: 700, color: C.dark }}>No offers yet</p>
          <p style={{ fontSize: 13, color: C.mu }}>Create your first offer to boost sales</p>
          <button onClick={() => setModal('new')} style={{ marginTop: 16, background: C.teal, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, cursor: 'pointer' }}>
            + Create First Offer
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(320px,1fr))', gap: 16 }}>
          {offers.map(o => {
            const m = TYPE_META[o.type] || { emoji: '🎯', color: C.teal, bg: '#F0FDFA' }
            return (
              <div key={o._id} style={{ background: '#fff', borderRadius: 18, border: `1px solid ${C.border}`, overflow: 'hidden', opacity: o.isActive ? 1 : 0.65 }}>
                {/* Card header */}
                <div style={{ background: m.bg, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    {m.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: C.dark, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.name}</p>
                    <p style={{ fontSize: 12, color: m.color, fontWeight: 600, margin: '2px 0 0' }}>{OFFER_TYPES.find(t => t.value === o.type)?.label}</p>
                  </div>
                  {/* Active toggle */}
                  <div onClick={() => handleToggle(o)} style={{ width: 40, height: 22, borderRadius: 11, background: o.isActive ? C.teal : '#D1D5DB', position: 'relative', cursor: 'pointer', flexShrink: 0 }}>
                    <div style={{ position: 'absolute', top: 2, left: o.isActive ? 20 : 2, width: 18, height: 18, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
                  </div>
                </div>

                {/* Details */}
                <div style={{ padding: '14px 18px' }}>
                  <p style={{ fontSize: 13, color: '#374151', margin: '0 0 8px', lineHeight: 1.5 }}>{describeOffer(o)}</p>
                  {o.description && <p style={{ fontSize: 12, color: C.mu, margin: '0 0 8px' }}>{o.description}</p>}
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {o.minOrderAmount > 0 && <span style={{ fontSize: 11, fontWeight: 600, background: '#F3F4F6', color: C.mu, padding: '3px 8px', borderRadius: 6 }}>Min ₹{o.minOrderAmount}</span>}
                    {o.endDate && <span style={{ fontSize: 11, fontWeight: 600, background: '#FEF3C7', color: '#92400E', padding: '3px 8px', borderRadius: 6 }}>Expires {new Date(o.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>}
                    <span style={{ fontSize: 11, fontWeight: 700, background: o.isActive ? '#D1FAE5' : '#F3F4F6', color: o.isActive ? '#065F46' : C.mu, padding: '3px 8px', borderRadius: 6 }}>{o.isActive ? '● Active' : '○ Inactive'}</span>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ borderTop: `1px solid ${C.border}`, padding: '10px 18px', display: 'flex', gap: 8 }}>
                  <button onClick={() => setModal(o)} style={{ flex: 1, padding: '8px 0', border: `1px solid ${C.border}`, borderRadius: 8, background: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', color: C.dark }}>Edit</button>
                  <button onClick={() => handleDelete(o._id)} style={{ flex: 1, padding: '8px 0', border: `1px solid #FECACA`, borderRadius: 8, background: '#FFF5F5', fontSize: 13, fontWeight: 600, cursor: 'pointer', color: C.red }}>Delete</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modal && <Modal initial={modal === 'new' ? undefined : modal} onClose={() => setModal(null)} onSave={handleSave} />}
    </div>
  )
}
