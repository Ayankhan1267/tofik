'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'

const HQ = 'https://admin.rabtnaturals.com'

const DEFAULT = {
    tagline: 'Where Nature Bonds with Skin.',
    description: 'Crafted with love and backed by science, each Rabt product is made using the natural goodness of pulses, grains, and Ayurvedic wisdom.',
    email: 'support@rabtnaturals.in',
    phone: '+91-7400070126',
    address: 'Mumbai, Maharashtra, India',
    copyright: '© 2025 Rabt Naturals. All rights reserved.',
    credit: 'Made with ❣️ by EasyTechInnovate',
    newsletter_heading: 'Get Skin Tips Delivered',
    newsletter_subtext: 'Weekly personalised skincare tips, offers & new launches.',
    social_instagram: 'https://www.instagram.com/rabt__naturals/',
    social_facebook: 'https://www.facebook.com/profile.php?id=61572243652898',
    social_youtube: '',
    social_twitter: '',
    social_whatsapp: '+917400070126',
}

const QUICK = [
    { label: 'Home',              href: '/' },
    { label: 'Products',          href: '/products' },
    { label: 'Skin Analysis',     href: '/skin-analysis' },
    { label: 'Book Consultation', href: '/consultation' },
    { label: 'Blog',              href: '/blogs' },
]
const SUPPORT = [
    { label: 'About Us',          href: '/about' },
    { label: 'Privacy Policy',    href: '/privacy' },
    { label: 'Terms & Conditions',href: '/terms' },
    { label: 'Shipping Policy',   href: '/shipping-policy' },
    { label: 'Refund Policy',     href: '/refund-policy' },
]
const JOIN_US = [
    { label: '👩‍⚕️ Join as Specialist', href: '/join-as-specialist' },
    { label: '🤝 Partner Program',     href: '/partner' },
    { label: '✨ Influencer Program',  href: '/influencer' },
]

// Social icon SVGs (inline so no extra lib needed)
const SocialIcons = {
    instagram: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
        </svg>
    ),
    facebook: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
        </svg>
    ),
    youtube: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M23.495 6.205a3.007 3.007 0 0 0-2.088-2.088c-1.87-.501-9.396-.501-9.396-.501s-7.507-.01-9.396.501A3.007 3.007 0 0 0 .527 6.205a31.247 31.247 0 0 0-.522 5.805 31.247 31.247 0 0 0 .522 5.783 3.007 3.007 0 0 0 2.088 2.088c1.868.502 9.396.502 9.396.502s7.506 0 9.396-.502a3.007 3.007 0 0 0 2.088-2.088 31.247 31.247 0 0 0 .5-5.783 31.247 31.247 0 0 0-.5-5.805zM9.609 15.601V8.408l6.264 3.602z"/>
        </svg>
    ),
    twitter: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
    ),
    whatsapp: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
        </svg>
    ),
}

export default function Footer() {
    const [cfg, setCfg] = useState(DEFAULT)
    const [email, setEmail] = useState('')
    const [subscribed, setSubscribed] = useState(false)

    useEffect(() => {
        fetch(`${HQ}/api/footer`, { next: { revalidate: 60 } })
            .then(r => r.json())
            .then(d => setCfg(c => ({ ...c, ...d })))
            .catch(() => {})
    }, [])

    const socials = [
        { key: 'instagram', href: cfg.social_instagram, icon: SocialIcons.instagram },
        { key: 'facebook',  href: cfg.social_facebook,  icon: SocialIcons.facebook },
        { key: 'youtube',   href: cfg.social_youtube,   icon: SocialIcons.youtube },
        { key: 'twitter',   href: cfg.social_twitter,   icon: SocialIcons.twitter },
        { key: 'whatsapp',  href: cfg.social_whatsapp ? `https://wa.me/${cfg.social_whatsapp.replace(/[^0-9]/g, '')}` : '', icon: SocialIcons.whatsapp },
    ].filter(s => s.href)

    return (
        <footer style={{ background: '#0b2b2b', color: '#fff', marginTop: 0 }}>

            {/* ── Newsletter Banner ── */}
            <div style={{ background: 'linear-gradient(135deg, #0197a6 0%, #017d89 100%)', padding: '28px 20px' }}>
                <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12 }}>
                    <div style={{ fontSize: 22 }}>💌</div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{cfg.newsletter_heading}</div>
                        <div style={{ fontSize: 13, color: 'rgba(255,255,255,.8)' }}>{cfg.newsletter_subtext}</div>
                    </div>
                    {subscribed ? (
                        <div style={{ background: 'rgba(255,255,255,.2)', borderRadius: 30, padding: '10px 24px', fontWeight: 700, fontSize: 13 }}>
                            ✅ You're on the list!
                        </div>
                    ) : (
                        <form onSubmit={e => { e.preventDefault(); if (email) setSubscribed(true) }}
                            style={{ display: 'flex', gap: 0, width: '100%', maxWidth: 400, borderRadius: 30, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,.2)' }}>
                            <input
                                type="email" value={email} onChange={e => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                required
                                style={{ flex: 1, padding: '13px 18px', border: 'none', outline: 'none', fontSize: 14, color: '#111', background: '#fff' }}
                            />
                            <button type="submit"
                                style={{ padding: '13px 22px', background: '#0b2b2b', border: 'none', color: '#fff', fontWeight: 800, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                Subscribe
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* ── Main grid ── */}
            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 20px 32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '36px 40px' }}>

                {/* Brand */}
                <div style={{ gridColumn: 'span 1' }}>
                    <Image src="/images/white-logo.png" alt="Rabt Naturals" width={110} height={110} style={{ width: 110, height: 'auto', marginBottom: 14 }} />
                    <p style={{ fontSize: 13, color: '#8ab8b8', lineHeight: 1.7, marginBottom: 6, fontWeight: 700 }}>{cfg.tagline}</p>
                    <p style={{ fontSize: 12.5, color: '#5a8a8a', lineHeight: 1.7, marginBottom: 20 }}>{cfg.description}</p>

                    {/* Social icons */}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {socials.map(s => (
                            <a key={s.key} href={s.href} target="_blank" rel="noopener noreferrer"
                                style={{ width: 38, height: 38, borderRadius: '50%', background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8ab8b8', transition: 'all .2s', textDecoration: 'none' }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#0197a6'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = '#0197a6' }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,.08)'; e.currentTarget.style.color = '#8ab8b8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,.12)' }}
                            >
                                {s.icon}
                            </a>
                        ))}
                    </div>
                </div>

                {/* Quick Links */}
                <div>
                    <div style={{ fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#0197a6', marginBottom: 18 }}>Quick Links</div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                        {QUICK.map(l => (
                            <li key={l.href}>
                                <Link href={l.href} style={{ color: '#8ab8b8', textDecoration: 'none', fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6, transition: 'color .15s' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#8ab8b8'}>
                                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#0197a6', flexShrink: 0 }} />
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Join Us */}
                <div>
                    <div style={{ fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#0197a6', marginBottom: 18 }}>Join Us</div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                        {JOIN_US.map(l => (
                            <li key={l.href}>
                                <Link href={l.href} style={{ color: '#8ab8b8', textDecoration: 'none', fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6, transition: 'color .15s' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#8ab8b8'}>
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Support */}
                <div>
                    <div style={{ fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#0197a6', marginBottom: 18 }}>Support</div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                        {SUPPORT.map(l => (
                            <li key={l.href}>
                                <Link href={l.href} style={{ color: '#8ab8b8', textDecoration: 'none', fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 6, transition: 'color .15s' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#8ab8b8'}>
                                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#0197a6', flexShrink: 0 }} />
                                    {l.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Contact */}
                <div>
                    <div style={{ fontWeight: 800, fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#0197a6', marginBottom: 18 }}>Contact Us</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                        {cfg.email && (
                            <a href={`mailto:${cfg.email}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, textDecoration: 'none' }}>
                                <span style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(1,151,166,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>✉️</span>
                                <div>
                                    <div style={{ fontSize: 10.5, color: '#5a8a8a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</div>
                                    <div style={{ fontSize: 13, color: '#8ab8b8', marginTop: 1 }}>{cfg.email}</div>
                                </div>
                            </a>
                        )}
                        {cfg.phone && (
                            <a href={`tel:${cfg.phone}`} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, textDecoration: 'none' }}>
                                <span style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(1,151,166,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>📞</span>
                                <div>
                                    <div style={{ fontSize: 10.5, color: '#5a8a8a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Phone</div>
                                    <div style={{ fontSize: 13, color: '#8ab8b8', marginTop: 1 }}>{cfg.phone}</div>
                                </div>
                            </a>
                        )}
                        {cfg.address && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                                <span style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(1,151,166,.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>📍</span>
                                <div>
                                    <div style={{ fontSize: 10.5, color: '#5a8a8a', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Address</div>
                                    <div style={{ fontSize: 13, color: '#8ab8b8', marginTop: 1 }}>{cfg.address}</div>
                                </div>
                            </div>
                        )}
                        {cfg.social_whatsapp && (
                            <a href={`https://wa.me/${cfg.social_whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#25D366', borderRadius: 20, padding: '8px 16px', textDecoration: 'none', fontSize: 12.5, fontWeight: 700, color: '#fff', width: 'fit-content' }}>
                                {SocialIcons.whatsapp} Chat on WhatsApp
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Trust strip ── */}
            <div style={{ borderTop: '1px solid rgba(255,255,255,.06)', borderBottom: '1px solid rgba(255,255,255,.06)', padding: '16px 20px' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', gap: 24, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                    {['🌿 100% Natural', '🔬 Dermatologist Tested', '🚚 Free Shipping ₹999+', '🔄 Easy Returns', '🇮🇳 Made in India'].map(t => (
                        <span key={t} style={{ fontSize: 12, color: '#5a8a8a', fontWeight: 600, whiteSpace: 'nowrap' }}>{t}</span>
                    ))}
                </div>
            </div>

            {/* ── Bottom bar ── */}
            <div style={{ padding: '16px 20px', textAlign: 'center' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <p style={{ margin: 0, fontSize: 12, color: '#3a6868' }}>{cfg.copyright}</p>
                    <p style={{ margin: 0, fontSize: 11.5, color: '#2d5555' }}>{cfg.credit}</p>
                </div>
            </div>
        </footer>
    )
}
