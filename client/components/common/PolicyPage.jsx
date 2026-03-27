'use client'
import Link from 'next/link'

const T = '#0197a6'

/* ── Shared layout for all policy pages ── */
export default function PolicyPage({ icon, title, subtitle, date, quickCards, sections, contact }) {
    return (
        <div style={{ minHeight: '100vh', background: '#f8fffe', overflowX: 'hidden' }}>

            {/* ── HERO ── */}
            <div style={{ background: 'linear-gradient(135deg,#003D40 0%,#0197a6 70%,#005f6b 100%)', padding: '52px 20px 64px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position:'absolute', top:-50, right:-50, width:200, height:200, borderRadius:'50%', background:'rgba(255,255,255,0.07)' }} />
                <div style={{ position:'absolute', bottom:-60, left:-20, width:180, height:180, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
                <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
                    <div style={{ fontSize: 44, marginBottom: 16 }}>{icon}</div>
                    <h1 style={{ color: '#fff', fontSize: 'clamp(24px,6vw,38px)', fontWeight: 900, lineHeight: 1.2, marginBottom: 12 }}>{title}</h1>
                    {subtitle && <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, marginBottom: 10, lineHeight: 1.6 }}>{subtitle}</p>}
                    {date && <div style={{ display: 'inline-block', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 20, padding: '5px 14px', fontSize: 12.5, color: 'rgba(255,255,255,0.85)', fontWeight: 600 }}>Effective: {date}</div>}
                </div>
            </div>

            {/* ── QUICK CARDS ── */}
            {quickCards && quickCards.length > 0 && (
                <div style={{ maxWidth: 840, margin: '-24px auto 0', padding: '0 20px', position: 'relative', zIndex: 5 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit,minmax(160px,1fr))`, gap: 12 }}>
                        {quickCards.map((c, i) => (
                            <div key={i} style={{ background: '#fff', borderRadius: 16, padding: '16px 14px', textAlign: 'center', boxShadow: '0 6px 24px rgba(1,151,166,0.1)', border: '1px solid rgba(1,151,166,0.08)' }}>
                                <div style={{ fontSize: 26, marginBottom: 8 }}>{c.icon}</div>
                                <div style={{ fontSize: 13, fontWeight: 800, color: '#111827', marginBottom: 4, lineHeight: 1.3 }}>{c.label}</div>
                                <div style={{ fontSize: 11.5, color: T, fontWeight: 700 }}>{c.value}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── CONTENT ── */}
            <div style={{ maxWidth: 840, margin: '0 auto', padding: `${quickCards ? 40 : 48}px 20px 60px` }}>

                {sections.map((sec, si) => (
                    <div key={si} style={{ background: '#fff', borderRadius: 20, padding: '28px 24px', marginBottom: 14, boxShadow: '0 2px 16px rgba(0,0,0,0.05)', border: '1px solid #f0fdfa' }}>
                        {/* Section header */}
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
                            <div style={{ width: 38, height: 38, borderRadius: 12, background: `linear-gradient(135deg,rgba(1,151,166,0.12),rgba(1,151,166,0.06))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0, border: '1px solid rgba(1,151,166,0.15)' }}>
                                {sec.icon || '📌'}
                            </div>
                            <div>
                                <h2 style={{ fontSize: 16, fontWeight: 900, color: '#111827', margin: 0, lineHeight: 1.3 }}>{sec.title}</h2>
                                {sec.subtitle && <div style={{ fontSize: 12.5, color: '#6b7280', marginTop: 3 }}>{sec.subtitle}</div>}
                            </div>
                        </div>

                        {/* Intro text */}
                        {sec.intro && <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.75, marginBottom: 14 }}>{sec.intro}</p>}

                        {/* Bullet list */}
                        {sec.items && (
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {sec.items.map((item, ii) => (
                                    <li key={ii} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, color: '#374151', lineHeight: 1.65 }}>
                                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: T, flexShrink: 0, marginTop: 8 }} />
                                        <span dangerouslySetInnerHTML={{ __html: item }} />
                                    </li>
                                ))}
                            </ul>
                        )}

                        {/* Sub-sections */}
                        {sec.subs && sec.subs.map((sub, subi) => (
                            <div key={subi} style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #f3f4f6' }}>
                                {sub.label && <div style={{ fontSize: 13, fontWeight: 800, color: '#374151', marginBottom: 8 }}>{sub.label}</div>}
                                {sub.text && <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, marginBottom: 8 }}>{sub.text}</p>}
                                {sub.items && (
                                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 7 }}>
                                        {sub.items.map((item, ii) => (
                                            <li key={ii} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, color: '#374151', lineHeight: 1.65 }}>
                                                <span style={{ width: 6, height: 6, borderRadius: '50%', background: sub.color || T, flexShrink: 0, marginTop: 8 }} />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}

                        {/* Highlight box */}
                        {sec.highlight && (
                            <div style={{ marginTop: 14, padding: '12px 16px', background: 'rgba(1,151,166,0.06)', border: '1px solid rgba(1,151,166,0.2)', borderRadius: 12, fontSize: 13.5, color: '#003D40', lineHeight: 1.6 }}>
                                {sec.highlight}
                            </div>
                        )}
                    </div>
                ))}

                {/* ── CONTACT ── */}
                {contact && (
                    <div style={{ background: 'linear-gradient(135deg,#003D40,#0197a6)', borderRadius: 20, padding: '28px 24px', marginBottom: 14 }}>
                        <div style={{ fontWeight: 900, fontSize: 18, color: '#fff', marginBottom: 6 }}>{contact.title || '📞 Contact Us'}</div>
                        {contact.subtitle && <div style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.75)', marginBottom: 18 }}>{contact.subtitle}</div>}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                            {(contact.items || []).map((item, i) => (
                                <a key={i} href={item.href || '#'} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 12, padding: '10px 16px', color: '#fff', textDecoration: 'none', fontSize: 13.5, fontWeight: 600, backdropFilter: 'blur(4px)' }}>
                                    <span style={{ fontSize: 18 }}>{item.icon}</span>
                                    {item.label}
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Back button */}
                <div style={{ textAlign: 'center', paddingTop: 8 }}>
                    <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 28px', background: '#fff', border: `2px solid ${T}33`, borderRadius: 14, fontWeight: 700, fontSize: 14, color: T, textDecoration: 'none', boxShadow: '0 2px 12px rgba(1,151,166,0.1)' }}>
                        ← Back to Home
                    </Link>
                </div>
            </div>
        </div>
    )
}
