'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const C = {
  teal: '#0197a6', dark: '#1A2E2B', mu: '#6B7280',
  border: '#E5E7EB', bg: '#FAFAF8', red: '#EF4444',
  green: '#10B981', gold: '#D4A853',
}

const EMPTY_FORM = {
  name: '', code: '', discountType: 'percentage', discount: '',
  minimumAmount: '', maximumDiscount: '', startDate: '', expiryDate: '',
  usageLimit: '', description: '', isActive: true, isVisible: true,
}

function CouponModal({ initial, onClose, onSave }: { initial?: any; onClose: () => void; onSave: (data: any) => void }) {
  const [form, setForm] = useState(initial || EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.code || !form.discount) { toast.error('Code and discount are required'); return }
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: C.dark }}>{initial?._id ? 'Edit Coupon' : 'Create Coupon'}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: C.mu }}>×</button>
        </div>

        <div style={{ display: 'grid', gap: 14 }}>
          {[
            { label: 'Coupon Name', key: 'name', placeholder: 'e.g. Summer Sale' },
            { label: 'Coupon Code *', key: 'code', placeholder: 'e.g. SAVE20', upper: true },
            { label: 'Description', key: 'description', placeholder: 'Short description for customers' },
          ].map(({ label, key, placeholder, upper }) => (
            <div key={key}>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>{label}</label>
              <input value={form[key]} onChange={e => set(key, upper ? e.target.value.toUpperCase() : e.target.value)}
                placeholder={placeholder}
                style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Discount Type *</label>
              <select value={form.discountType} onChange={e => set('discountType', e.target.value)}
                style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none' }}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Discount Value *</label>
              <input type="number" value={form.discount} onChange={e => set('discount', e.target.value)}
                placeholder={form.discountType === 'percentage' ? 'e.g. 20' : 'e.g. 100'}
                style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Min. Order Amount (₹)</label>
              <input type="number" value={form.minimumAmount} onChange={e => set('minimumAmount', e.target.value)}
                placeholder="0"
                style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Max Discount (₹)</label>
              <input type="number" value={form.maximumDiscount} onChange={e => set('maximumDiscount', e.target.value)}
                placeholder="No limit"
                style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Start Date</label>
              <input type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)}
                style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Expiry Date</label>
              <input type="date" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)}
                style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: C.mu, marginBottom: 4, display: 'block' }}>Usage Limit</label>
            <input type="number" value={form.usageLimit} onChange={e => set('usageLimit', e.target.value)}
              placeholder="Unlimited"
              style={{ width: '100%', border: `1px solid ${C.border}`, borderRadius: 8, padding: '9px 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 10, background: form.isActive ? '#F0FDF4' : '#fff' }}>
              <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} style={{ width: 15, height: 15, accentColor: C.teal }} />
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.dark, display: 'block' }}>Active</span>
                <span style={{ fontSize: 11, color: C.mu }}>Coupon works</span>
              </div>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', padding: '10px 12px', border: `1px solid ${form.isVisible ? '#BFDBFE' : C.border}`, borderRadius: 10, background: form.isVisible ? '#EFF6FF' : '#FFF5F5' }}>
              <input type="checkbox" checked={form.isVisible !== false} onChange={e => set('isVisible', e.target.checked)} style={{ width: 15, height: 15, accentColor: '#2563EB' }} />
              <div>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.dark, display: 'block' }}>{form.isVisible !== false ? '👁️ Public' : '🔒 Secret'}</span>
                <span style={{ fontSize: 11, color: C.mu }}>{form.isVisible !== false ? 'Shown in offers' : 'Auto-apply only'}</span>
              </div>
            </label>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 9, border: `1px solid ${C.border}`, background: '#fff', color: C.mu, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleSave} disabled={saving}
            style={{ flex: 2, padding: '10px', borderRadius: 9, border: 'none', background: C.teal, color: '#fff', fontSize: 14, fontWeight: 700, cursor: 'pointer', opacity: saving ? 0.7 : 1 }}>
            {saving ? 'Saving...' : (initial?._id ? 'Update Coupon' : 'Create Coupon')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/coupons')
      const data = await res.json()
      setCoupons(Array.isArray(data) ? data : [])
    } catch { toast.error('Failed to load coupons') }
    setLoading(false)
  }

  useEffect(() => { fetchCoupons() }, [])

  const handleSave = async (form: any) => {
    try {
      const body = {
        name: form.name,
        code: form.code.toUpperCase(),
        discountType: form.discountType,
        discount: Number(form.discount),
        minimumAmount: form.minimumAmount ? Number(form.minimumAmount) : 0,
        maximumDiscount: form.maximumDiscount ? Number(form.maximumDiscount) : null,
        startDate: form.startDate || null,
        expiryDate: form.expiryDate || null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        description: form.description,
        isActive: form.isActive,
      }

      if (editing?._id) {
        await fetch('/api/coupons', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, _id: editing._id }) })
        toast.success('Coupon updated!')
      } else {
        await fetch('/api/coupons', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        toast.success('Coupon created!')
      }
      setShowModal(false)
      setEditing(null)
      fetchCoupons()
    } catch { toast.error('Failed to save coupon') }
  }

  const handleToggle = async (c: any) => {
    try {
      await fetch('/api/coupons', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ _id: c._id, isActive: !c.isActive }) })
      toast.success(c.isActive ? 'Coupon deactivated' : 'Coupon activated')
      fetchCoupons()
    } catch { toast.error('Failed to update') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return
    setDeleting(id)
    try {
      // Use the backend API since HQ coupons route doesn't have DELETE
      // We'll call a direct MongoDB delete via a new endpoint or update isActive
      await fetch(`/api/coupons?id=${id}`, { method: 'DELETE' })
      toast.success('Coupon deleted')
      fetchCoupons()
    } catch { toast.error('Failed to delete') }
    setDeleting(null)
  }

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
    toast.success('Code copied!')
  }

  const isExpired = (c: any) => c.expiresAt && new Date(c.expiresAt) < new Date()

  return (
    <div style={{ padding: '24px', maxWidth: 1100 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: C.dark, margin: 0 }}>Coupon Management</h1>
          <p style={{ color: C.mu, fontSize: 14, margin: '4px 0 0' }}>Create and manage discount coupons for customers</p>
        </div>
        <button onClick={() => { setEditing(null); setShowModal(true) }}
          style={{ background: C.teal, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
          + Create Coupon
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total Coupons', value: coupons.length, color: C.teal },
          { label: 'Active', value: coupons.filter(c => c.isActive && !isExpired(c)).length, color: C.green },
          { label: 'Expired', value: coupons.filter(isExpired).length, color: C.red },
          { label: 'Total Uses', value: coupons.reduce((s, c) => s + (c.usedCount || 0), 0), color: C.gold },
        ].map(s => (
          <div key={s.label} style={{ background: '#fff', borderRadius: 12, padding: '16px 18px', border: `1px solid ${C.border}` }}>
            <div style={{ fontSize: 26, fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 14, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center', color: C.mu }}>Loading coupons...</div>
        ) : coupons.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: C.mu }}>No coupons yet. Create your first coupon!</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#F9FAFB', borderBottom: `1px solid ${C.border}` }}>
                {['Code', 'Discount', 'Min Order', 'Expiry', 'Usage', 'Status', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: C.mu, whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {coupons.map((c, i) => {
                const expired = isExpired(c)
                return (
                  <tr key={c._id} style={{ borderBottom: i < coupons.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 14, color: C.teal, background: 'rgba(1,151,166,0.08)', padding: '3px 10px', borderRadius: 6 }}>{c.code}</span>
                        <button onClick={() => copyCode(c.code)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: copiedCode === c.code ? C.green : C.mu, fontSize: 11 }}>
                          {copiedCode === c.code ? '✓' : '⎘'}
                        </button>
                      </div>
                      {c.name && <div style={{ fontSize: 11, color: C.mu, marginTop: 2 }}>{c.name}</div>}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, color: C.green }}>
                      {c.discountType === 'percentage' ? `${c.discount}% OFF` : `₹${c.discount} OFF`}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: C.mu }}>
                      {c.minimumAmount > 0 ? `₹${c.minimumAmount}` : '—'}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: expired ? C.red : C.mu }}>
                      {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-IN') : c.expiryDate ? new Date(c.expiryDate).toLocaleDateString('en-IN') : '—'}
                      {expired && <span style={{ marginLeft: 4, fontSize: 10, color: C.red }}>EXPIRED</span>}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: C.mu }}>
                      {c.usedCount || 0}{c.usageLimit ? `/${c.usageLimit}` : ''}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <button onClick={() => handleToggle(c)}
                        style={{ padding: '4px 12px', borderRadius: 20, border: 'none', fontSize: 11, fontWeight: 600, cursor: 'pointer', background: c.isActive && !expired ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.1)', color: c.isActive && !expired ? C.green : C.red }}>
                        {c.isActive && !expired ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => { setEditing(c); setShowModal(true) }}
                          style={{ background: 'rgba(1,151,166,0.08)', color: C.teal, border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                          Edit
                        </button>
                        <button onClick={() => handleDelete(c._id)} disabled={deleting === c._id}
                          style={{ background: 'rgba(239,68,68,0.08)', color: C.red, border: 'none', borderRadius: 7, padding: '5px 12px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                          {deleting === c._id ? '...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <CouponModal
          initial={editing}
          onClose={() => { setShowModal(false); setEditing(null) }}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
