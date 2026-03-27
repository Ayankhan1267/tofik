'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function InfluencerManagerPage() {
  const [influencers, setInfluencers] = useState<any[]>([])
  const [loading, setLoading]         = useState(true)
  const [mounted, setMounted]         = useState(false)
  const [mainTab, setMainTab]         = useState<'influencers'|'payouts'>('influencers')
  const [tab, setTab]                 = useState<'all'|'pending'|'approved'|'rejected'>('all')
  const [selected, setSelected]       = useState<any>(null)
  const [editForm, setEditForm]       = useState<any>({})
  const [saving, setSaving]           = useState(false)
  const [search, setSearch]           = useState('')

  // payouts
  const [payouts, setPayouts]         = useState<any[]>([])
  const [payoutsLoading, setPayoutsLoading] = useState(false)
  const [payoutsLoaded, setPayoutsLoaded]   = useState(false)
  const [payoutTab, setPayoutTab]     = useState<'all'|'pending'|'paid'|'rejected'>('pending')
  const [processingId, setProcessingId]   = useState<string|null>(null)
  const [rejectModal, setRejectModal] = useState<any>(null)
  const [rejectNote, setRejectNote]   = useState('')

  useEffect(() => { setMounted(true); load() }, [])

  useEffect(() => {
    if (mainTab === 'payouts' && !payoutsLoaded) loadPayouts()
  }, [mainTab])

  async function load() {
    setLoading(true)
    try {
      const r = await fetch('/api/influencer-apply')
      if (r.ok) setInfluencers(await r.json())
    } catch { toast.error('Load failed') }
    setLoading(false)
  }

  async function loadPayouts() {
    setPayoutsLoading(true)
    try {
      const r = await fetch('/api/influencer-payout')
      if (r.ok) setPayouts(await r.json())
    } catch { toast.error('Payouts load failed') }
    setPayoutsLoading(false)
    setPayoutsLoaded(true)
  }

  async function save() {
    if (!selected) return
    setSaving(true)
    try {
      const r = await fetch('/api/influencer-apply', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selected.id, ...editForm }),
      })
      if (r.ok) {
        toast.success('Updated!')
        setInfluencers(prev => prev.map(x => x.id === selected.id ? { ...x, ...editForm } : x))
        setSelected(null)
      } else toast.error('Failed')
    } catch { toast.error('Error') }
    setSaving(false)
  }

  async function processPayout(id: string, status: 'paid' | 'rejected', notes?: string) {
    setProcessingId(id)
    try {
      const r = await fetch('/api/influencer-payout', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, notes }),
      })
      if (r.ok) {
        toast.success(status === 'paid' ? 'Payout marked as paid!' : 'Payout rejected')
        setPayouts(prev => prev.map(p => p.id === id ? { ...p, status, notes } : p))
        setRejectModal(null)
        setRejectNote('')
      } else {
        const d = await r.json()
        toast.error(d.error || 'Failed')
      }
    } catch { toast.error('Error') }
    setProcessingId(null)
  }

  function openEdit(inf: any) {
    setSelected(inf)
    setEditForm({
      status: inf.status,
      commission_pct: inf.commission_pct || 10,
      login_code: inf.login_code || '',
      referral_code: inf.referral_code || '',
      notes: inf.notes || '',
    })
  }

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  }

  const filtered = influencers.filter(x => {
    if (tab !== 'all' && x.status !== tab) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      return (x.name || '').toLowerCase().includes(q) || (x.email || '').toLowerCase().includes(q) || (x.instagram || '').toLowerCase().includes(q)
    }
    return true
  })

  const filteredPayouts = payouts.filter(p => payoutTab === 'all' || p.status === payoutTab)

  const pendingInf     = influencers.filter(x => x.status === 'pending').length
  const approvedInf    = influencers.filter(x => x.status === 'approved').length
  const pendingPayouts = payouts.filter(p => p.status === 'pending').length
  const inp: any = { background: 'var(--s2)', border: '1px solid var(--b2)', borderRadius: 8, padding: '8px 10px', color: 'var(--tx)', fontSize: 12.5, fontFamily: 'Outfit', outline: 'none' }

  const fmtCurrency = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)

  if (!mounted) return null

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800 }}>✨ Influencer <span style={{ color: 'var(--gold)' }}>Manager</span></h1>
          <p style={{ color: 'var(--mu)', fontSize: 12.5, marginTop: 4 }}>{influencers.length} influencers · {pendingInf} pending · {approvedInf} active · {pendingPayouts > 0 ? <span style={{ color: 'var(--orange)' }}>{pendingPayouts} payout requests</span> : '0 payout requests'}</p>
        </div>
        <button onClick={() => { load(); if (mainTab === 'payouts') { setPayoutsLoaded(false); loadPayouts() } }} style={{ padding: '8px 16px', background: 'var(--blL)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 8, color: 'var(--blue)', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>Refresh</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total',          value: influencers.length,                                          color: 'var(--blue)'   },
          { label: 'Pending Apps',   value: pendingInf,                                                  color: 'var(--orange)' },
          { label: 'Approved',       value: approvedInf,                                                 color: 'var(--green)'  },
          { label: 'Rejected',       value: influencers.filter(x => x.status === 'rejected').length,     color: 'var(--red)'    },
          { label: 'Payout Pending', value: pendingPayouts,                                              color: '#f59e0b'       },
          { label: 'Total Paid',     value: fmtCurrency(payouts.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0)), color: 'var(--green)' },
        ].map((s, i) => (
          <div key={i} className="card">
            <div style={{ fontSize: 9.5, fontWeight: 700, color: 'var(--mu)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: 8 }}>{s.label}</div>
            <div style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 800, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Main Tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--s2)', borderRadius: 12, padding: 4, marginBottom: 20, width: 'fit-content' }}>
        <button onClick={() => setMainTab('influencers')} style={{ padding: '8px 20px', background: mainTab === 'influencers' ? 'var(--s1)' : 'transparent', border: 'none', borderRadius: 8, color: mainTab === 'influencers' ? 'var(--gold)' : 'var(--mu)', fontWeight: mainTab === 'influencers' ? 700 : 500, fontSize: 13, cursor: 'pointer', fontFamily: 'Outfit' }}>
          👥 Influencers
        </button>
        <button onClick={() => setMainTab('payouts')} style={{ padding: '8px 20px', background: mainTab === 'payouts' ? 'var(--s1)' : 'transparent', border: 'none', borderRadius: 8, color: mainTab === 'payouts' ? 'var(--gold)' : 'var(--mu)', fontWeight: mainTab === 'payouts' ? 700 : 500, fontSize: 13, cursor: 'pointer', fontFamily: 'Outfit', display: 'flex', alignItems: 'center', gap: 6 }}>
          💸 Payouts {pendingPayouts > 0 && <span style={{ background: '#f59e0b', color: '#fff', borderRadius: 20, fontSize: 10, fontWeight: 800, padding: '1px 7px' }}>{pendingPayouts}</span>}
        </button>
      </div>

      {/* ── INFLUENCERS TAB ── */}
      {mainTab === 'influencers' && (
        <>
          {/* Sub-tabs + Search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 4, background: 'var(--s2)', borderRadius: 10, padding: 4 }}>
              {(['all','pending','approved','rejected'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)} style={{ padding: '7px 14px', background: tab === t ? 'var(--s1)' : 'transparent', border: 'none', borderRadius: 8, color: tab === t ? 'var(--gold)' : 'var(--mu)', fontWeight: tab === t ? 700 : 500, fontSize: 12, cursor: 'pointer', fontFamily: 'Outfit', textTransform: 'capitalize' }}>{t}</button>
              ))}
            </div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email, handle…" style={{ ...inp, flex: 1, minWidth: 200 }} />
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ width: 28, height: 28, border: '2px solid var(--gold)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
            </div>
          ) : filtered.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>✨</div>
              <div style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 800 }}>No influencers found</div>
              <div style={{ fontSize: 12.5, color: 'var(--mu)', marginTop: 6 }}>Applications from /influencer will appear here</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(340px,1fr))', gap: 14 }}>
              {filtered.map((inf: any) => (
                <div key={inf.id} className="card" style={{ borderLeft: `3px solid ${inf.status === 'approved' ? 'var(--green)' : inf.status === 'rejected' ? 'var(--red)' : 'var(--orange)'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800 }}>{inf.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--mu)', marginTop: 2 }}>{inf.email}</div>
                      <div style={{ fontSize: 11, color: 'var(--mu)' }}>{inf.phone}</div>
                    </div>
                    <span style={{ fontSize: 10, padding: '3px 9px', borderRadius: 20, fontWeight: 700, textTransform: 'capitalize',
                      background: inf.status === 'approved' ? 'var(--grL)' : inf.status === 'rejected' ? 'var(--rdL)' : 'var(--orL)',
                      color: inf.status === 'approved' ? 'var(--green)' : inf.status === 'rejected' ? 'var(--red)' : 'var(--orange)' }}>
                      {inf.status}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                    {inf.instagram && <span style={{ fontSize: 11, padding: '3px 10px', background: 'rgba(236,72,153,0.1)', color: '#db2777', borderRadius: 20, fontWeight: 600 }}>📸 {inf.instagram}</span>}
                    {inf.youtube   && <span style={{ fontSize: 11, padding: '3px 10px', background: 'rgba(239,68,68,0.1)',  color: '#dc2626', borderRadius: 20, fontWeight: 600 }}>🎥 {inf.youtube}</span>}
                    {inf.other_platform && <span style={{ fontSize: 11, padding: '3px 10px', background: 'var(--s2)', color: 'var(--mu2)', borderRadius: 20, fontWeight: 600 }}>{inf.other_platform}</span>}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 10 }}>
                    {[
                      ['Niche', inf.niche],
                      ['Followers', inf.followers_count],
                      ['Referral Code', inf.referral_code],
                      ['Commission', (inf.commission_pct || 10) + '%'],
                    ].filter(([,v]) => v).map(([l, v]) => (
                      <div key={l as string} style={{ background: 'var(--s2)', borderRadius: 7, padding: '5px 9px' }}>
                        <div style={{ fontSize: 9.5, color: 'var(--mu)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 1 }}>{l}</div>
                        <div style={{ fontSize: 12, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</div>
                      </div>
                    ))}
                  </div>

                  {inf.status === 'approved' && (
                    <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                      {[
                        ['🔗', inf.total_clicks || 0, 'clicks'],
                        ['🛍️', inf.total_orders || 0, 'orders'],
                        ['💰', '₹' + (inf.total_earnings || 0), 'earned'],
                        ['⏳', '₹' + (inf.pending_payout || 0), 'pending'],
                      ].map(([ic, v, l]) => (
                        <div key={l as string} style={{ flex: 1, background: 'var(--s2)', borderRadius: 8, padding: '6px 8px', textAlign: 'center' }}>
                          <div style={{ fontSize: 13 }}>{ic}</div>
                          <div style={{ fontSize: 12, fontWeight: 800 }}>{v}</div>
                          <div style={{ fontSize: 9, color: 'var(--mu)' }}>{l}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {inf.notes && (
                    <div style={{ fontSize: 11.5, padding: '6px 10px', background: 'rgba(234,179,8,0.1)', border: '1px solid rgba(234,179,8,0.3)', borderRadius: 7, marginBottom: 10, color: 'var(--gold)' }}>
                      📝 {inf.notes}
                    </div>
                  )}

                  <div style={{ fontSize: 10.5, color: 'var(--mu)', marginBottom: 10 }}>
                    Applied: {new Date(inf.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>

                  <button onClick={() => openEdit(inf)} style={{ width: '100%', padding: '9px', background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', border: 'none', borderRadius: 8, color: '#fff', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>
                    ✏️ Review / Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ── PAYOUTS TAB ── */}
      {mainTab === 'payouts' && (
        <>
          {/* Filter tabs */}
          <div style={{ display: 'flex', gap: 4, background: 'var(--s2)', borderRadius: 10, padding: 4, marginBottom: 16, width: 'fit-content' }}>
            {([['all','All'], ['pending','⏳ Pending'], ['paid','✅ Paid'], ['rejected','❌ Rejected']] as const).map(([v, l]) => (
              <button key={v} onClick={() => setPayoutTab(v)} style={{ padding: '7px 14px', background: payoutTab === v ? 'var(--s1)' : 'transparent', border: 'none', borderRadius: 8, color: payoutTab === v ? 'var(--gold)' : 'var(--mu)', fontWeight: payoutTab === v ? 700 : 500, fontSize: 12, cursor: 'pointer', fontFamily: 'Outfit' }}>{l}</button>
            ))}
          </div>

          {payoutsLoading ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <div style={{ width: 28, height: 28, border: '2px solid var(--gold)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
            </div>
          ) : filteredPayouts.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 48 }}>
              <div style={{ fontSize: 36, marginBottom: 10 }}>💸</div>
              <div style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 800 }}>No payout requests</div>
              <div style={{ fontSize: 12.5, color: 'var(--mu)', marginTop: 6 }}>Influencers ke payout requests yahan aayenge</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredPayouts.map((p: any) => (
                <div key={p.id} className="card" style={{ borderLeft: `3px solid ${p.status === 'paid' ? 'var(--green)' : p.status === 'rejected' ? 'var(--red)' : '#f59e0b'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                    {/* Left info */}
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                        <div style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 800, color: p.status === 'paid' ? 'var(--green)' : p.status === 'rejected' ? 'var(--red)' : '#f59e0b' }}>
                          {fmtCurrency(p.amount)}
                        </div>
                        <span style={{ fontSize: 10, padding: '3px 9px', borderRadius: 20, fontWeight: 700, textTransform: 'capitalize',
                          background: p.status === 'paid' ? 'var(--grL)' : p.status === 'rejected' ? 'var(--rdL)' : 'rgba(245,158,11,0.15)',
                          color: p.status === 'paid' ? 'var(--green)' : p.status === 'rejected' ? 'var(--red)' : '#f59e0b' }}>
                          {p.status}
                        </span>
                      </div>

                      <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 4 }}>{p.influencer_name}</div>

                      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                        <div style={{ fontSize: 11.5, color: 'var(--mu)' }}>
                          📅 Requested: {new Date(p.requested_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                        {p.processed_at && (
                          <div style={{ fontSize: 11.5, color: 'var(--mu)' }}>
                            ✅ Processed: {new Date(p.processed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          </div>
                        )}
                      </div>

                      {/* Payment details */}
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                        {p.upi_id && (
                          <div style={{ background: 'var(--s2)', borderRadius: 8, padding: '5px 10px', fontSize: 12 }}>
                            <span style={{ color: 'var(--mu)', fontWeight: 600 }}>UPI: </span>
                            <span style={{ fontWeight: 700 }}>{p.upi_id}</span>
                          </div>
                        )}
                        {p.bank_account && (
                          <>
                            <div style={{ background: 'var(--s2)', borderRadius: 8, padding: '5px 10px', fontSize: 12 }}>
                              <span style={{ color: 'var(--mu)', fontWeight: 600 }}>Acc: </span>
                              <span style={{ fontWeight: 700 }}>{p.bank_account}</span>
                            </div>
                            <div style={{ background: 'var(--s2)', borderRadius: 8, padding: '5px 10px', fontSize: 12 }}>
                              <span style={{ color: 'var(--mu)', fontWeight: 600 }}>IFSC: </span>
                              <span style={{ fontWeight: 700 }}>{p.bank_ifsc}</span>
                            </div>
                            {p.bank_name && (
                              <div style={{ background: 'var(--s2)', borderRadius: 8, padding: '5px 10px', fontSize: 12 }}>
                                <span style={{ color: 'var(--mu)', fontWeight: 600 }}>Name: </span>
                                <span style={{ fontWeight: 700 }}>{p.bank_name}</span>
                              </div>
                            )}
                          </>
                        )}
                      </div>

                      {p.notes && (
                        <div style={{ marginTop: 8, fontSize: 11.5, color: 'var(--mu2)', padding: '5px 10px', background: 'rgba(234,179,8,0.08)', borderRadius: 6, border: '1px solid rgba(234,179,8,0.2)' }}>
                          📝 {p.notes}
                        </div>
                      )}
                    </div>

                    {/* Action buttons (only for pending) */}
                    {p.status === 'pending' && (
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <button
                          onClick={() => processPayout(p.id, 'paid')}
                          disabled={processingId === p.id}
                          style={{ padding: '9px 18px', background: 'var(--grL)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 8, color: 'var(--green)', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>
                          {processingId === p.id ? '…' : '✅ Mark Paid'}
                        </button>
                        <button
                          onClick={() => { setRejectModal(p); setRejectNote('') }}
                          disabled={processingId === p.id}
                          style={{ padding: '9px 18px', background: 'var(--rdL)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: 'var(--red)', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>
                          ❌ Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Edit Modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)', zIndex: 5000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: 'var(--s1)', border: '1px solid var(--b2)', borderRadius: 16, padding: '26px 28px', width: 480, maxWidth: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ fontFamily: 'Syne', fontSize: 17, fontWeight: 800, marginBottom: 4 }}>{selected.name}</div>
            <div style={{ fontSize: 12, color: 'var(--mu2)', marginBottom: 20 }}>{selected.email} · {selected.instagram}</div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--mu2)', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Status</label>
              <select value={editForm.status} onChange={e => setEditForm((p: any) => ({ ...p, status: e.target.value }))} style={{ ...inp, width: '100%' }}>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--mu2)', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Commission % (1–30)</label>
              <input type="number" min="1" max="30" value={editForm.commission_pct} onChange={e => setEditForm((p: any) => ({ ...p, commission_pct: Number(e.target.value) }))} style={{ ...inp, width: '100%' }} />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--mu2)', textTransform: 'uppercase' }}>Login Code (WhatsApp pe bhejo)</label>
                <button onClick={() => setEditForm((p: any) => ({ ...p, login_code: genCode() }))} style={{ fontSize: 10, padding: '2px 8px', background: 'var(--blL)', border: '1px solid rgba(59,130,246,.3)', borderRadius: 5, color: 'var(--blue)', cursor: 'pointer', fontFamily: 'Outfit' }}>Generate</button>
              </div>
              <input value={editForm.login_code} onChange={e => setEditForm((p: any) => ({ ...p, login_code: e.target.value }))} style={{ ...inp, width: '100%', letterSpacing: 2 }} placeholder="e.g. RABT1234" />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--mu2)', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Referral Code</label>
              <input value={editForm.referral_code} onChange={e => setEditForm((p: any) => ({ ...p, referral_code: e.target.value.toUpperCase() }))} style={{ ...inp, width: '100%', letterSpacing: 3, fontWeight: 700 }} />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--mu2)', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Notes</label>
              <textarea value={editForm.notes} onChange={e => setEditForm((p: any) => ({ ...p, notes: e.target.value }))} rows={2} style={{ ...inp, width: '100%', resize: 'none' }} />
            </div>

            <div style={{ display: 'flex', gap: 9 }}>
              <button onClick={() => setSelected(null)} style={{ flex: 1, padding: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--b2)', borderRadius: 8, color: 'var(--mu2)', fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>Cancel</button>
              <button onClick={save} disabled={saving} style={{ flex: 2, padding: 10, background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', border: 'none', borderRadius: 8, color: '#fff', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>
                {saving ? 'Saving…' : '✅ Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)', zIndex: 5000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ background: 'var(--s1)', border: '1px solid var(--b2)', borderRadius: 16, padding: '26px 28px', width: 420, maxWidth: '100%' }}>
            <div style={{ fontFamily: 'Syne', fontSize: 16, fontWeight: 800, marginBottom: 4 }}>❌ Reject Payout</div>
            <div style={{ fontSize: 12.5, color: 'var(--mu2)', marginBottom: 18 }}>{rejectModal.influencer_name} · {fmtCurrency(rejectModal.amount)}</div>
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--mu2)', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Reason / Note (optional)</label>
              <textarea value={rejectNote} onChange={e => setRejectNote(e.target.value)} rows={3}
                placeholder="e.g. UPI ID galat hai, dobara submit karo"
                style={{ ...inp, width: '100%', resize: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: 9 }}>
              <button onClick={() => setRejectModal(null)} style={{ flex: 1, padding: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid var(--b2)', borderRadius: 8, color: 'var(--mu2)', fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>Cancel</button>
              <button onClick={() => processPayout(rejectModal.id, 'rejected', rejectNote)} disabled={processingId === rejectModal.id}
                style={{ flex: 2, padding: 10, background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)', borderRadius: 8, color: 'var(--red)', fontWeight: 700, fontSize: 12.5, cursor: 'pointer', fontFamily: 'Outfit' }}>
                {processingId === rejectModal.id ? 'Processing…' : '❌ Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
