'use client'

import { useState, useEffect, useCallback } from 'react'
import useUserStore from '../../../../store/userStore'
import { useGetProfile, useAddAddress, useUpdateAddress, useDeleteAddress } from '../../../../hooks/useAuth'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

const EMPTY_FORM = { pincode: '', city: '', state: '', street: '', landmark: '', type: 'home', country: 'India', isDefault: false }

const INDIAN_STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal']

const TYPE_META = {
    home:  { emoji: '🏠', label: 'Home',  bg: '#eff6ff', color: '#1d4ed8' },
    work:  { emoji: '🏢', label: 'Work',  bg: '#f0fdf4', color: '#15803d' },
    other: { emoji: '📍', label: 'Other', bg: '#fafafa', color: '#6b7280' },
}

// ── Input field ─────────────────────────────────────────────
function FInput({ label, name, value, onChange, type = 'text', placeholder, required, maxLength, suffix, disabled }) {
    return (
        <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 5 }}>
                {label}{required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
            </label>
            <div style={{ position: 'relative' }}>
                <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder || label}
                    maxLength={maxLength} disabled={disabled}
                    style={{ width: '100%', padding: suffix ? '12px 40px 12px 14px' : '12px 14px', borderRadius: 10, fontSize: 14, color: disabled ? '#9ca3af' : '#111827', border: `1.5px solid #e5e7eb`, background: disabled ? '#f9fafb' : '#fff', outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s' }}
                    onFocus={e => { if (!disabled) e.target.style.borderColor = P }}
                    onBlur={e => { e.target.style.borderColor = '#e5e7eb' }} />
                {suffix && <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }}>{suffix}</div>}
            </div>
        </div>
    )
}

// ── Address form bottom-sheet ────────────────────────────────
function AddressSheet({ initial, onSave, onClose, isSaving }) {
    const [form, setForm] = useState(initial || EMPTY_FORM)
    const [fetchingPin, setFetchingPin] = useState(false)

    const onChange = e => {
        const { name, value, type: t, checked } = e.target
        setForm(f => ({ ...f, [name]: t === 'checkbox' ? checked : value }))
    }

    // Auto-fill city + state from pincode
    useEffect(() => {
        if (form.pincode.length !== 6) return
        let cancelled = false
        setFetchingPin(true)
        apiClient.get(`/pincode/${form.pincode}`)
            .then(res => {
                if (cancelled) return
                if (res.success && res.data?.[0]?.PostOffice?.[0]) {
                    const po = res.data[0].PostOffice[0]
                    setForm(f => ({ ...f, city: po.District, state: po.State }))
                    toast.success('City & State auto-filled ✓')
                } else {
                    toast.error('Pincode not found')
                }
            })
            .catch(() => { if (!cancelled) toast.error('Could not fetch pincode details') })
            .finally(() => { if (!cancelled) setFetchingPin(false) })
        return () => { cancelled = true }
    }, [form.pincode])

    const validate = () => {
        if (!form.pincode.trim() || !/^\d{6}$/.test(form.pincode)) { toast.error('Enter a valid 6-digit pincode'); return false }
        if (!form.street.trim())   { toast.error('Street address is required'); return false }
        if (!form.city.trim())     { toast.error('City is required'); return false }
        if (!form.state)           { toast.error('State is required'); return false }
        return true
    }

    const onSubmit = () => { if (validate()) onSave(form) }

    const isEditing = !!initial?._id

    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.48)', zIndex: 999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: '#fff', borderRadius: '22px 22px 0 0', width: '100%', maxWidth: 540, maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 -10px 48px rgba(0,0,0,.15)' }} onClick={e => e.stopPropagation()}>

                {/* handle + title */}
                <div style={{ position: 'sticky', top: 0, background: '#fff', zIndex: 10, padding: '14px 18px 12px', borderBottom: '1px solid #f3f4f6' }}>
                    <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '0 auto 14px' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: 800, fontSize: 17, color: '#111827' }}>{isEditing ? '✏️ Edit Address' : '➕ Add New Address'}</div>
                        <button onClick={onClose} style={{ background: '#f3f4f6', border: 'none', borderRadius: 8, padding: '6px 12px', fontWeight: 700, fontSize: 13, color: '#374151', cursor: 'pointer' }}>✕</button>
                    </div>
                </div>

                <div style={{ padding: '18px 18px 8px' }}>
                    {/* Address type selector */}
                    <div style={{ marginBottom: 16 }}>
                        <label style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, display: 'block', marginBottom: 8 }}>Address Type *</label>
                        <div style={{ display: 'flex', gap: 8 }}>
                            {Object.entries(TYPE_META).map(([val, m]) => (
                                <button key={val} type="button" onClick={() => setForm(f => ({ ...f, type: val }))}
                                    style={{ flex: 1, padding: '10px 8px', borderRadius: 10, border: `2px solid ${form.type === val ? P : '#e5e7eb'}`, background: form.type === val ? PL : '#fff', cursor: 'pointer', textAlign: 'center', transition: 'all .15s' }}>
                                    <div style={{ fontSize: 20 }}>{m.emoji}</div>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: form.type === val ? PD : '#6b7280', marginTop: 3 }}>{m.label}</div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Pincode — first, triggers auto-fill */}
                    <FInput label="Pincode" name="pincode" value={form.pincode} onChange={onChange} type="text" placeholder="6-digit pincode" required maxLength={6}
                        suffix={fetchingPin
                            ? <div style={{ width: 16, height: 16, border: `2px solid ${PL}`, borderTop: `2px solid ${P}`, borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                            : form.city ? <span style={{ fontSize: 12, color: '#22c55e', fontWeight: 700 }}>✓</span> : null}
                    />

                    {/* City + State auto-filled */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                        <FInput label="City" name="city" value={form.city} onChange={onChange} placeholder="Auto-filled" required />
                        <div style={{ marginBottom: 14 }}>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 5 }}>
                                State <span style={{ color: '#ef4444' }}>*</span>
                            </label>
                            <select name="state" value={form.state} onChange={onChange}
                                style={{ width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14, color: '#111827', border: '1.5px solid #e5e7eb', background: '#fff', outline: 'none', boxSizing: 'border-box' }}>
                                <option value="">Select state</option>
                                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                    </div>

                    <FInput label="Street Address" name="street" value={form.street} onChange={onChange} placeholder="House no., building, colony, street" required />
                    <FInput label="Landmark" name="landmark" value={form.landmark} onChange={onChange} placeholder="Near school, market, temple…" />

                    {/* Default toggle */}
                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '10px 14px', background: form.isDefault ? PL : '#f9fafb', borderRadius: 10, border: `1.5px solid ${form.isDefault ? P : '#e5e7eb'}`, marginBottom: 4, transition: 'all .15s' }}>
                        <div onClick={() => setForm(f => ({ ...f, isDefault: !f.isDefault }))}
                            style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${form.isDefault ? P : '#d1d5db'}`, background: form.isDefault ? P : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer' }}>
                            {form.isDefault && <span style={{ color: '#fff', fontSize: 13, fontWeight: 900 }}>✓</span>}
                        </div>
                        <div>
                            <div style={{ fontSize: 13.5, fontWeight: 700, color: form.isDefault ? PD : '#374151' }}>Set as default address</div>
                            <div style={{ fontSize: 11.5, color: '#9ca3af' }}>Used automatically at checkout</div>
                        </div>
                    </label>
                </div>

                {/* Submit */}
                <div style={{ padding: '12px 18px 28px', display: 'flex', gap: 10, position: 'sticky', bottom: 0, background: '#fff', borderTop: '1px solid #f3f4f6' }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '13px', background: '#f3f4f6', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: '#374151', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={onSubmit} disabled={isSaving}
                        style={{ flex: 2, padding: '13px', background: isSaving ? PL : `linear-gradient(135deg, ${P}, ${PD})`, border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: isSaving ? PD : '#fff', cursor: isSaving ? 'not-allowed' : 'pointer' }}>
                        {isSaving ? 'Saving…' : isEditing ? '✓ Update Address' : '✓ Save Address'}
                    </button>
                </div>

                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            </div>
        </div>
    )
}

// ── Delete confirm sheet ─────────────────────────────────────
function DeleteSheet({ onConfirm, onClose, isPending }) {
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.48)', zIndex: 999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={onClose}>
            <div style={{ background: '#fff', borderRadius: '22px 22px 0 0', width: '100%', maxWidth: 540, padding: '20px 20px 32px', boxShadow: '0 -10px 48px rgba(0,0,0,.15)' }} onClick={e => e.stopPropagation()}>
                <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '0 auto 18px' }} />
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                    <div style={{ fontSize: 44, marginBottom: 10 }}>🗑️</div>
                    <div style={{ fontWeight: 800, fontSize: 17, color: '#111827', marginBottom: 6 }}>Delete this address?</div>
                    <p style={{ fontSize: 13.5, color: '#6b7280', lineHeight: 1.5 }}>This address will be permanently removed from your account.</p>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '13px', background: '#f3f4f6', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: '#374151', cursor: 'pointer' }}>Keep it</button>
                    <button onClick={onConfirm} disabled={isPending}
                        style={{ flex: 1, padding: '13px', background: isPending ? '#fca5a5' : '#dc2626', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: '#fff', cursor: isPending ? 'not-allowed' : 'pointer' }}>
                        {isPending ? 'Deleting…' : 'Yes, Delete'}
                    </button>
                </div>
            </div>
        </div>
    )
}

// ── Address card ─────────────────────────────────────────────
function AddressCard({ address, onEdit, onDelete }) {
    const m = TYPE_META[address.type] || TYPE_META.other
    return (
        <div style={{ background: '#fff', borderRadius: 16, border: `2px solid ${address.isDefault ? P : '#e5e7eb'}`, overflow: 'hidden', position: 'relative', boxShadow: address.isDefault ? `0 0 0 1px ${P}20` : 'none' }}>
            {address.isDefault && (
                <div style={{ background: P, color: '#fff', fontSize: 10.5, fontWeight: 700, padding: '3px 10px', textAlign: 'center', letterSpacing: 0.5, textTransform: 'uppercase' }}>
                    ⭐ Default Address
                </div>
            )}
            <div style={{ padding: '14px 15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>{m.emoji}</div>
                        <div>
                            <div style={{ fontWeight: 800, fontSize: 14, color: '#111827' }}>{m.label}</div>
                            <div style={{ fontSize: 11.5, color: '#9ca3af' }}>{address.pincode}</div>
                        </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={() => onEdit(address)} style={{ background: PL, color: PD, border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>✏️ Edit</button>
                        <button onClick={() => onDelete(address._id)} style={{ background: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}>🗑</button>
                    </div>
                </div>

                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 3, lineHeight: 1.4 }}>{address.street}</div>
                {address.landmark && <div style={{ fontSize: 12.5, color: '#6b7280', marginBottom: 3 }}>Near {address.landmark}</div>}
                <div style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>{address.city}, {address.state} – {address.pincode}</div>
                <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>{address.country}</div>
            </div>
        </div>
    )
}

// ── Main page ────────────────────────────────────────────────
export default function MyAddressesPage() {
    const { user } = useUserStore()
    const { data: profileData, isLoading, refetch } = useGetProfile()
    const addMutation    = useAddAddress()
    const updateMutation = useUpdateAddress()
    const deleteMutation = useDeleteAddress()

    const [addresses, setAddresses]     = useState([])
    const [showForm, setShowForm]       = useState(false)
    const [editTarget, setEditTarget]   = useState(null)   // address obj being edited
    const [deleteTarget, setDeleteTarget] = useState(null) // address _id to delete

    useEffect(() => {
        const u = profileData?.data || user
        if (u?.addresses) setAddresses(u.addresses)
    }, [profileData, user])

    const userData = profileData?.data || user
    const phone    = userData?.phoneNumber
    const fullName = [userData?.firstName, userData?.lastName].filter(Boolean).join(' ') || 'You'

    const handleSave = useCallback((formData) => {
        const data = { type: formData.type, street: formData.street.trim(), city: formData.city.trim(), state: formData.state, pincode: formData.pincode.trim(), country: formData.country, isDefault: formData.isDefault, ...(formData.landmark?.trim() ? { landmark: formData.landmark.trim() } : {}) }

        if (editTarget) {
            updateMutation.mutate({ addressId: editTarget._id, addressData: data }, {
                onSuccess: () => { setShowForm(false); setEditTarget(null); refetch() }
            })
        } else {
            addMutation.mutate(data, {
                onSuccess: () => { setShowForm(false); refetch() }
            })
        }
    }, [editTarget, addMutation, updateMutation, refetch])

    const handleEdit = (addr) => { setEditTarget(addr); setShowForm(true) }

    const handleDeleteRequest = (id) => {
        if (addresses.length <= 1) { toast.error('You must have at least one address'); return }
        setDeleteTarget(id)
    }

    const handleDeleteConfirm = () => {
        deleteMutation.mutate(deleteTarget, {
            onSuccess: () => { setDeleteTarget(null); refetch() }
        })
    }

    const isSaving = addMutation.isPending || updateMutation.isPending

    if (isLoading) return (
        <div style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ width: 36, height: 36, border: `3px solid ${PL}`, borderTop: `3px solid ${P}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
            <p style={{ color: '#9ca3af', fontSize: 13 }}>Loading addresses…</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    )

    return (
        <div style={{ paddingBottom: 32 }}>

            {/* ── Hero ── */}
            <div style={{ background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, padding: '20px 18px 22px', borderRadius: '0 0 24px 24px', color: '#fff' }}>
                <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 1, color: 'rgba(255,255,255,.65)', marginBottom: 4 }}>Saved Addresses</div>
                <h1 style={{ margin: '0 0 10px', fontSize: 22, fontWeight: 900 }}>My Addresses</h1>

                {/* GoKwik-style detected badge */}
                {phone && (
                    <div style={{ background: 'rgba(255,255,255,.15)', borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, backdropFilter: 'blur(8px)' }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📱</div>
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.65)', fontWeight: 600, marginBottom: 1 }}>Addresses detected for</div>
                            <div style={{ fontWeight: 800, fontSize: 14 }}>{phone}</div>
                            <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.7)', marginTop: 1 }}>{fullName} · {addresses.length} saved address{addresses.length !== 1 ? 'es' : ''}</div>
                        </div>
                        <div style={{ background: '#22c55e', borderRadius: 8, padding: '4px 10px', fontSize: 11, fontWeight: 700 }}>✓ Verified</div>
                    </div>
                )}
            </div>

            {/* ── Address list ── */}
            <div style={{ padding: '18px 16px 0' }}>

                {addresses.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <div style={{ fontSize: 52, marginBottom: 12 }}>📍</div>
                        <div style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 6 }}>No saved addresses</div>
                        <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 20, lineHeight: 1.6 }}>Add your delivery address to make checkout faster.</p>
                        <button onClick={() => { setEditTarget(null); setShowForm(true) }}
                            style={{ background: `linear-gradient(135deg, ${P}, ${PD})`, color: '#fff', border: 'none', borderRadius: 12, padding: '12px 28px', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                            ➕ Add First Address
                        </button>
                    </div>
                ) : (
                    <>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                            {/* Default first */}
                            {[...addresses].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0)).map(addr => (
                                <AddressCard key={addr._id} address={addr} onEdit={handleEdit} onDelete={handleDeleteRequest} />
                            ))}
                        </div>

                        <button onClick={() => { setEditTarget(null); setShowForm(true) }}
                            style={{ width: '100%', padding: '14px', background: '#fff', border: `2px dashed ${P}`, borderRadius: 14, fontWeight: 700, fontSize: 14, color: P, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                            ➕ Add New Address
                        </button>
                    </>
                )}

                {/* checkout tip */}
                <div style={{ background: PL, border: `1.5px solid #a5f3fc`, borderRadius: 13, padding: '12px 14px', marginTop: 18, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>⚡</span>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: PD, marginBottom: 3 }}>Faster checkout</div>
                        <p style={{ margin: 0, fontSize: 12, color: '#0e7490', lineHeight: 1.5 }}>Your saved addresses appear automatically at checkout — no need to type them again.</p>
                    </div>
                </div>
            </div>

            {/* bottom sheets */}
            {showForm && (
                <AddressSheet
                    initial={editTarget}
                    onSave={handleSave}
                    onClose={() => { setShowForm(false); setEditTarget(null) }}
                    isSaving={isSaving}
                />
            )}
            {deleteTarget && (
                <DeleteSheet
                    onConfirm={handleDeleteConfirm}
                    onClose={() => setDeleteTarget(null)}
                    isPending={deleteMutation.isPending}
                />
            )}
        </div>
    )
}
