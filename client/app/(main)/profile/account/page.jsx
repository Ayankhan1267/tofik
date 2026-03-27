'use client'

import { useState, useEffect } from 'react'
import useUserStore from '../../../../store/userStore'
import { useGetProfile, useUpdateProfile } from '../../../../hooks/useAuth'
import { toast } from 'sonner'

const P  = '#0197a6'
const PD = '#017d89'
const PL = '#e6f8fa'

const Field = ({ label, name, value, onChange, type = 'text', disabled, locked, placeholder, hint }) => (
    <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</label>
            {locked && <span style={{ fontSize: 11, background: '#f0fdf4', color: '#15803d', borderRadius: 6, padding: '2px 7px', fontWeight: 600 }}>🔒 Verified</span>}
        </div>
        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            placeholder={placeholder || label}
            disabled={disabled}
            style={{
                width: '100%', padding: '12px 14px', borderRadius: 10, fontSize: 14, fontWeight: 500, color: disabled ? '#6b7280' : '#111827',
                border: `1.5px solid ${disabled ? '#f3f4f6' : '#e5e7eb'}`, background: disabled ? '#f9fafb' : '#fff',
                outline: 'none', boxSizing: 'border-box', transition: 'border-color .2s',
            }}
            onFocus={e => { if (!disabled) e.target.style.borderColor = P }}
            onBlur={e => { e.target.style.borderColor = disabled ? '#f3f4f6' : '#e5e7eb' }}
        />
        {hint && <p style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 4 }}>{hint}</p>}
    </div>
)

const INDIAN_STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal']

export default function AccountDetailsPage() {
    const { user } = useUserStore()
    const { data: profileData, isLoading, refetch } = useGetProfile()
    const updateMutation = useUpdateProfile()

    const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phoneNumber: '' })
    const [editing, setEditing] = useState(false)

    useEffect(() => {
        const u = profileData?.data || user
        if (u) setForm({ firstName: u.firstName || '', lastName: u.lastName || '', email: u.email || '', phoneNumber: u.phoneNumber || '' })
    }, [profileData, user])

    const onChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

    const onSave = async () => {
        if (!form.firstName.trim()) { toast.error('First name is required'); return }
        if (!form.lastName.trim())  { toast.error('Last name is required'); return }
        if (!form.email.trim())     { toast.error('Email is required'); return }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { toast.error('Invalid email'); return }
        updateMutation.mutate({ firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim() }, {
            onSuccess: () => { setEditing(false); refetch() }
        })
    }

    const onCancel = () => {
        const u = profileData?.data || user
        if (u) setForm({ firstName: u.firstName || '', lastName: u.lastName || '', email: u.email || '', phoneNumber: u.phoneNumber || '' })
        setEditing(false)
    }

    const displayName = [form.firstName, form.lastName].filter(Boolean).join(' ') || 'User'
    const initials = [form.firstName?.[0], form.lastName?.[0]].filter(Boolean).join('').toUpperCase() || 'U'
    const memberSince = profileData?.data?.createdAt ? new Date(profileData.data.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : null

    if (isLoading) return (
        <div style={{ padding: 32, textAlign: 'center' }}>
            <div style={{ width: 36, height: 36, border: `3px solid ${PL}`, borderTop: `3px solid ${P}`, borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
            <p style={{ color: '#9ca3af', fontSize: 13 }}>Loading profile…</p>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
    )

    return (
        <div style={{ paddingBottom: 32 }}>

            {/* ── Hero ── */}
            <div style={{ background: `linear-gradient(135deg, ${P} 0%, ${PD} 100%)`, padding: '24px 18px 28px', borderRadius: '0 0 28px 28px', textAlign: 'center', color: '#fff' }}>
                {/* Avatar */}
                <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,.2)', border: '3px solid rgba(255,255,255,.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: 28, fontWeight: 900 }}>
                    {initials}
                </div>
                <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 900 }}>{displayName}</h2>
                {form.phoneNumber && (
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,.18)', borderRadius: 20, padding: '4px 12px', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                        📱 {form.phoneNumber}
                        <span style={{ background: '#22c55e', borderRadius: 10, padding: '1px 7px', fontSize: 10.5, fontWeight: 700 }}>Verified</span>
                    </div>
                )}
                {memberSince && <div style={{ fontSize: 11.5, color: 'rgba(255,255,255,.6)', marginTop: 4 }}>Member since {memberSince}</div>}
            </div>

            {/* ── Form ── */}
            <div style={{ padding: '20px 16px 0' }}>

                {/* Section header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 16, color: '#111827' }}>Personal Details</div>
                        <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>Update your name and email</div>
                    </div>
                    {!editing && (
                        <button onClick={() => setEditing(true)}
                            style={{ background: PL, color: PD, border: 'none', borderRadius: 10, padding: '8px 16px', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                            ✏️ Edit
                        </button>
                    )}
                </div>

                <div style={{ background: '#fff', borderRadius: 16, border: '1.5px solid #e5e7eb', padding: '18px 16px', marginBottom: 16 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 4 }}>
                        <Field label="First Name" name="firstName" value={form.firstName} onChange={onChange} disabled={!editing} placeholder="First name" />
                        <Field label="Last Name"  name="lastName"  value={form.lastName}  onChange={onChange} disabled={!editing} placeholder="Last name" />
                    </div>
                    <Field label="Email" name="email" value={form.email} onChange={onChange} type="email" disabled={!editing} placeholder="your@email.com" />
                    <Field label="Phone Number" name="phoneNumber" value={form.phoneNumber} onChange={onChange} type="tel" disabled locked hint="Phone number is linked to your account and cannot be changed." />
                </div>

                {/* action buttons */}
                {editing && (
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button onClick={onCancel} disabled={updateMutation.isPending}
                            style={{ flex: 1, padding: '13px', background: '#f3f4f6', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: '#374151', cursor: 'pointer' }}>
                            Cancel
                        </button>
                        <button onClick={onSave} disabled={updateMutation.isPending}
                            style={{ flex: 2, padding: '13px', background: updateMutation.isPending ? PL : `linear-gradient(135deg, ${P}, ${PD})`, border: 'none', borderRadius: 12, fontWeight: 700, fontSize: 14, color: updateMutation.isPending ? PD : '#fff', cursor: updateMutation.isPending ? 'not-allowed' : 'pointer' }}>
                            {updateMutation.isPending ? 'Saving…' : '✓ Save Changes'}
                        </button>
                    </div>
                )}

                {/* account info cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 20 }}>
                    {[
                        { emoji: '🔐', label: 'Login Method', val: 'OTP via Phone' },
                        { emoji: '🌿', label: 'Account Type', val: 'Customer' },
                    ].map((c, i) => (
                        <div key={i} style={{ background: '#fff', border: '1.5px solid #e5e7eb', borderRadius: 13, padding: '14px 14px' }}>
                            <div style={{ fontSize: 22, marginBottom: 6 }}>{c.emoji}</div>
                            <div style={{ fontSize: 11, color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 }}>{c.label}</div>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827' }}>{c.val}</div>
                        </div>
                    ))}
                </div>

                {/* security note */}
                <div style={{ background: '#f0fdf4', border: '1.5px solid #bbf7d0', borderRadius: 13, padding: '12px 14px', marginTop: 14, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>🛡️</span>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#15803d', marginBottom: 3 }}>Your account is secured</div>
                        <p style={{ margin: 0, fontSize: 12, color: '#166534', lineHeight: 1.5 }}>Login is protected by OTP on your verified mobile number. No passwords needed.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}
