'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const HQ = 'https://admin.rabtnaturals.com'
const T  = '#0197a6'

const DEFAULTS = {
  hero_title:    'Where Nature Bonds With Skin',
  hero_subtitle: '"Rabt" — the timeless bond between skin and nature. Born from the idea that skincare should be as pure, honest, and rooted as our traditions.',
  story_para1:   'Crafted with love and backed by science, each Rabt product is made using the natural goodness of pulses, grains, and Ayurvedic wisdom. We don\'t just create skincare — we create a ritual of self-love, personalization, and trust.',
  story_para2:   'From kitchen-inspired ingredients like masoor, moong, and oats, to innovative blends with niacinamide, vitamin C, and green tea — every formula is developed to suit real Indian skin and real lifestyles.',
  stat1_num: '10,000+', stat1_label: 'Skin Profiles',
  stat2_num: '50+',     stat2_label: 'Natural Ingredients',
  stat3_num: '4.9★',    stat3_label: 'Avg Rating',
  stat4_num: '100%',    stat4_label: 'Clinically Backed',
  values:       'Transparency 🔍,Sustainability 🌿,Inclusivity 🤝,Science-Backed 🔬,Cruelty Free 🐰,Made in India 🇮🇳',
  cta_title:   'Your Skin Has a Story',
  cta_subtitle: 'Whether you\'re just starting your skincare journey or switching to something real — Rabt is here to bond with you. Naturally, deeply, and truly.',
  cta_tagline: 'Let nature write it beautifully.',
}

export default function AboutUs() {
  const [d, setD] = useState(DEFAULTS)

  useEffect(() => {
    fetch(`${HQ}/api/page-content?key=page_about`)
      .then(r => r.ok ? r.json() : {})
      .then(remote => { if (remote && Object.keys(remote).length) setD({ ...DEFAULTS, ...remote }) })
      .catch(() => {})
  }, [])

  const stats = [
    { icon:'👥', num: d.stat1_num, label: d.stat1_label },
    { icon:'🌿', num: d.stat2_num, label: d.stat2_label },
    { icon:'⭐', num: d.stat3_num, label: d.stat3_label },
    { icon:'🔬', num: d.stat4_num, label: d.stat4_label },
  ]
  const values = (d.values || '').split(',').map(v => v.trim()).filter(Boolean)

  return (
    <div style={{ minHeight: '100vh', background: '#f8fffe', overflowX: 'hidden' }}>

      {/* ── HERO ── */}
      <div style={{ background: 'linear-gradient(135deg,#003D40 0%,#0197a6 60%,#005f6b 100%)', padding: '64px 20px 80px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position:'absolute', top:-60, right:-60, width:240, height:240, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }} />
        <div style={{ position:'absolute', bottom:-80, left:-40, width:300, height:300, borderRadius:'50%', background:'rgba(255,255,255,0.04)' }} />
        <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:500, height:500, borderRadius:'50%', background:'rgba(255,255,255,0.03)' }} />

        <div style={{ maxWidth: 800, margin: '0 auto', textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.25)', borderRadius:30, padding:'6px 18px', marginBottom:24, backdropFilter:'blur(4px)' }}>
            <span style={{ fontSize:14 }}>🌿</span>
            <span style={{ color:'#fff', fontSize:12.5, fontWeight:700, letterSpacing:'0.06em' }}>RABT NATURALS</span>
          </div>
          <h1 style={{ color:'#fff', fontSize:'clamp(28px,7vw,48px)', fontWeight:900, lineHeight:1.15, marginBottom:20 }}>
            {d.hero_title}
          </h1>
          <p style={{ color:'rgba(255,255,255,0.85)', fontSize:'clamp(14px,3.5vw,18px)', lineHeight:1.7, maxWidth:600, margin:'0 auto 32px' }}>
            {d.hero_subtitle}
          </p>
          <div style={{ display:'flex', justifyContent:'center', gap:12, flexWrap:'wrap' }}>
            <Link href="/skin-analysis" style={{ display:'inline-block', padding:'13px 28px', background:'#fff', borderRadius:14, fontWeight:800, fontSize:14, color:'#003D40', textDecoration:'none', boxShadow:'0 4px 20px rgba(0,0,0,0.2)' }}>
              Know Your Skin →
            </Link>
            <Link href="/products" style={{ display:'inline-block', padding:'13px 28px', background:'rgba(255,255,255,0.15)', border:'2px solid rgba(255,255,255,0.4)', borderRadius:14, fontWeight:700, fontSize:14, color:'#fff', textDecoration:'none', backdropFilter:'blur(4px)' }}>
              Explore Products
            </Link>
          </div>
        </div>
      </div>

      {/* ── STATS STRIP ── */}
      <div style={{ maxWidth:900, margin:'-28px auto 0', padding:'0 20px', position:'relative', zIndex:5 }}>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(140px,1fr))', gap:12 }}>
          {stats.map((s,i) => (
            <div key={i} style={{ background:'#fff', borderRadius:18, padding:'18px 14px', textAlign:'center', boxShadow:'0 8px 32px rgba(1,151,166,0.12)', border:'1px solid rgba(1,151,166,0.1)' }}>
              <div style={{ fontSize:28, marginBottom:6 }}>{s.icon}</div>
              <div style={{ fontSize:20, fontWeight:900, color:'#003D40', lineHeight:1 }}>{s.num}</div>
              <div style={{ fontSize:11.5, color:'#6b7280', fontWeight:600, marginTop:4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:900, margin:'0 auto', padding:'48px 20px 60px' }}>

        {/* ── OUR STORY ── */}
        <div style={{ background:'#fff', borderRadius:24, padding:'32px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(0,0,0,0.06)', border:'1px solid #f0fdfa' }}>
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:18 }}>
            <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#0197a6,#017d89)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>🌱</div>
            <h2 style={{ fontSize:22, fontWeight:900, color:'#111827', margin:0 }}>Our Story</h2>
          </div>
          <p style={{ color:'#374151', fontSize:15, lineHeight:1.8, marginBottom:16 }}>{d.story_para1}</p>
          <p style={{ color:'#374151', fontSize:15, lineHeight:1.8, margin:0 }}>{d.story_para2}</p>
        </div>

        {/* ── INGREDIENTS ── */}
        <div style={{ marginBottom:24 }}>
          <h2 style={{ fontSize:20, fontWeight:900, color:'#111827', marginBottom:16, display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ display:'inline-flex', width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#d1fae5,#a7f3d0)', alignItems:'center', justifyContent:'center', fontSize:18 }}>🧪</span>
            What Goes Into Every Drop
          </h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(240px,1fr))', gap:14 }}>
            {[
              { icon:'🫘', title:'Traditional Ingredients', desc:'Masoor, Moong, Oats, Chana dal — the wisdom of Indian kitchens, now in your skincare.', bg:'#fefce8', border:'#fde68a', color:'#92400e' },
              { icon:'🔬', title:'Modern Science',         desc:'Niacinamide, Vitamin C, Hyaluronic Acid, Green Tea — backed by dermatology.', bg:'#eff6ff', border:'#bfdbfe', color:'#1e40af' },
              { icon:'🚫', title:'Clean Formulation',      desc:'Free from parabens, sulfates, and harsh chemicals. What goes on your skin matters.', bg:'#fdf4ff', border:'#e9d5ff', color:'#6d28d9' },
              { icon:'🌍', title:'Made for India',          desc:'Designed for Indian skin types, climate, and lifestyle — not generic Western formulas.', bg:'#f0fdf4', border:'#a7f3d0', color:'#065f46' },
            ].map((c,i) => (
              <div key={i} style={{ background:c.bg, border:`1.5px solid ${c.border}`, borderRadius:18, padding:'20px 18px' }}>
                <div style={{ fontSize:28, marginBottom:10 }}>{c.icon}</div>
                <div style={{ fontWeight:800, fontSize:14.5, color:c.color, marginBottom:8 }}>{c.title}</div>
                <div style={{ fontSize:13.5, color:'#374151', lineHeight:1.6 }}>{c.desc}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── WHAT SETS US APART ── */}
        <div style={{ background:'#fff', borderRadius:24, padding:'32px 28px', marginBottom:24, boxShadow:'0 4px 24px rgba(0,0,0,0.06)', border:'1px solid #f0fdfa' }}>
          <h2 style={{ fontSize:20, fontWeight:900, color:'#111827', marginBottom:20, display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ display:'inline-flex', width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#f0fdfa,#a7f3d0)', alignItems:'center', justifyContent:'center', fontSize:18 }}>⭐</span>
            What Sets Us Apart
          </h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))', gap:16 }}>
            {[
              { icon:'🤖', title:'AI Skin Analysis',         desc:'Free 2-minute AI skin analysis — know your real skin type across 32 parameters.',  color:T },
              { icon:'👩‍⚕️', title:'Free Skin Specialist',    desc:'Every customer gets access to a trained skin stylist for a personalised routine.',  color:'#7c3aed' },
              { icon:'🌿', title:'Personalized Routines',    desc:'No one-size-fits-all. Your skin is unique — your routine should be too.',           color:'#059669' },
              { icon:'💬', title:'Ongoing Support',           desc:'Reminders, check-ins, and expert support throughout your skincare journey.',          color:'#d97706' },
            ].map((i,idx) => (
              <div key={idx} style={{ display:'flex', gap:14, alignItems:'flex-start', padding:'14px 16px', background:'#f9fafb', borderRadius:16, border:'1px solid #f3f4f6' }}>
                <div style={{ width:42, height:42, borderRadius:12, background:`${i.color}15`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>{i.icon}</div>
                <div>
                  <div style={{ fontWeight:800, fontSize:14, color:'#111827', marginBottom:4 }}>{i.title}</div>
                  <div style={{ fontSize:13, color:'#6b7280', lineHeight:1.5 }}>{i.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── VALUES ── */}
        <div style={{ background:'linear-gradient(135deg,rgba(1,151,166,0.08),rgba(1,151,166,0.03))', border:`1.5px solid rgba(1,151,166,0.2)`, borderRadius:24, padding:'32px 28px', marginBottom:24 }}>
          <h2 style={{ fontSize:20, fontWeight:900, color:'#111827', marginBottom:20, textAlign:'center' }}>Our Values 🫀</h2>
          <div style={{ display:'flex', gap:12, flexWrap:'wrap', justifyContent:'center' }}>
            {values.map((v,i) => (
              <span key={i} style={{ padding:'8px 18px', background:'#fff', border:`1.5px solid rgba(1,151,166,0.25)`, borderRadius:30, fontSize:13.5, fontWeight:700, color:'#003D40', boxShadow:'0 2px 8px rgba(1,151,166,0.1)' }}>{v}</span>
            ))}
          </div>
        </div>

        {/* ── CTA ── */}
        <div style={{ background:'linear-gradient(135deg,#003D40,#0197a6)', borderRadius:24, padding:'40px 28px', textAlign:'center', position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-30, right:-30, width:150, height:150, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }} />
          <div style={{ position:'relative', zIndex:1 }}>
            <div style={{ fontSize:40, marginBottom:14 }}>🌿</div>
            <h3 style={{ color:'#fff', fontSize:22, fontWeight:900, marginBottom:10 }}>{d.cta_title}</h3>
            <p style={{ color:'rgba(255,255,255,0.8)', fontSize:15, lineHeight:1.7, maxWidth:480, margin:'0 auto 24px' }}>{d.cta_subtitle}</p>
            <p style={{ color:'#a7f3d0', fontSize:16, fontWeight:700, marginBottom:24 }}>{d.cta_tagline}</p>
            <div style={{ display:'flex', justifyContent:'center', gap:12, flexWrap:'wrap' }}>
              <Link href="/skin-analysis" style={{ display:'inline-block', padding:'13px 28px', background:'#fff', borderRadius:14, fontWeight:800, fontSize:14, color:'#003D40', textDecoration:'none', boxShadow:'0 4px 16px rgba(0,0,0,0.15)' }}>
                🌿 Discover Your Skin Type
              </Link>
              <Link href="/products" style={{ display:'inline-block', padding:'13px 28px', background:'rgba(255,255,255,0.15)', border:'2px solid rgba(255,255,255,0.35)', borderRadius:14, fontWeight:700, fontSize:14, color:'#fff', textDecoration:'none' }}>
                Explore Products →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
