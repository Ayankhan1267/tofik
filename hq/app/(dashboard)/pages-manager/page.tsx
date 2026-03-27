'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import toast from 'react-hot-toast'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

/* ─── Default content ─────────────────────────────────── */
const DEFAULTS: Record<string, any> = {
  page_about: {
    hero_title:    'Where Nature Bonds With Skin',
    hero_subtitle: '"Rabt" — the timeless bond between skin and nature. Born from the idea that skincare should be as pure, honest, and rooted as our traditions.',
    story_para1:   "Crafted with love and backed by science, each Rabt product is made using the natural goodness of pulses, grains, and Ayurvedic wisdom. We don't just create skincare — we create a ritual of self-love, personalization, and trust.",
    story_para2:   'From kitchen-inspired ingredients like masoor, moong, and oats, to innovative blends with niacinamide, vitamin C, and green tea — every formula is developed to suit real Indian skin and real lifestyles.',
    stat1_num: '10,000+', stat1_label: 'Skin Profiles',
    stat2_num: '50+',     stat2_label: 'Natural Ingredients',
    stat3_num: '4.9★',    stat3_label: 'Avg Rating',
    stat4_num: '100%',    stat4_label: 'Clinically Backed',
    values:       'Transparency 🔍,Sustainability 🌿,Inclusivity 🤝,Science-Backed 🔬,Cruelty Free 🐰,Made in India 🇮🇳',
    cta_title:   'Your Skin Has a Story',
    cta_subtitle: "Whether you're just starting your skincare journey or switching to something real — Rabt is here to bond with you. Naturally, deeply, and truly.",
    cta_tagline: 'Let nature write it beautifully.',
  },
  page_privacy: {
    date: '29 July 2025',
    subtitle: 'We are committed to protecting your privacy and being transparent about how we use your data.',
    s1_items: 'Name, Email Address, Phone Number\nShipping / Billing Address\nDate of Birth (optional)\nSkin Type or Preferences (via AI / skin quiz)\nPayment details processed via Razorpay / Paytm / UPI — we do not store card details\nIP Address, Device Type, Browser, Pages Visited\nCookies and Tracking Technologies',
    s2_items: 'Process and fulfill orders\nProvide personalised skincare recommendations\nSend important updates, order confirmations, and reminders\nImprove our products, website, and customer experience\nCommunicate promotions, offers, and brand news\nPrevent fraudulent transactions',
    s3_items: 'Trusted service providers (payment gateways, logistics partners, etc.)\nLegal authorities, if required for compliance\nAnalytics tools (like Google Analytics or Meta Pixel) for internal insights',
    s4_items: 'Access, update, or delete your personal information\nOpt-out of marketing emails or WhatsApp messages\nDisable cookies from browser settings',
    s5_text: 'We implement industry-standard security measures to protect your data, including SSL encryption, secure servers, and limited access protocols.',
    s6_text: 'Our services are not intended for individuals under the age of 13. We do not knowingly collect data from children.',
    s7_text: 'We may update this policy from time to time. The updated version will be posted on this page with the revised date.',
    contact_email: 'support@rabtnaturals.in',
    contact_wa: '+91-9755535872',
    contact_phone: '+91-7400070126',
  },
  page_terms: {
    date: '29 July 2025',
    subtitle: 'By using Rabt Naturals, you agree to these terms. Please read them carefully.',
    s1_text: 'By using our website or placing an order, you confirm that you are at least 18 years old and legally capable of entering into a binding contract.',
    s2_items: 'All our products are suitable for topical use only (unless otherwise stated).\nProduct details, pricing, and availability are subject to change without notice.\nResults may vary based on individual skin types. Always do a patch test before full use.',
    s3_items: 'Orders are confirmed only after successful payment (for prepaid orders).\nCash on Delivery (COD) is available with a nominal fee.\nRabt Naturals reserves the right to cancel any suspicious or fraudulent order without notice.',
    s4_items: 'All prices listed are in INR (₹) and inclusive of applicable GST.\nFinal billing amount may include shipping charges, COD fee, or discounts.',
    s5_items: 'Orders are dispatched within 1–2 business days and delivered within 3–7 working days.\nDelivery delays may occur due to unforeseen circumstances or peak seasons.',
    s6_items: 'Returns are accepted only for damaged, defective, or incorrect items within 48 hours of delivery.\nNo returns for opened, used, or wrongly ordered items.',
    s7_items: 'All content on the site is the intellectual property of Rabt Naturals.\nUnauthorized use, reproduction, or distribution is strictly prohibited.',
    s8_items: 'Rabt Naturals shall not be held liable for any indirect or consequential damages.\nOur maximum liability shall not exceed the total value of the product purchased.',
    s9_items: 'Use the site for unlawful purposes\nUpload false, misleading, or harmful content\nInterfere with the functioning of the website',
    s10_text: 'Your use of the site is also governed by our Privacy Policy.',
    s11_text: 'These terms are governed by the laws of India. Disputes shall be subject to the jurisdiction of the courts of Mumbai, Maharashtra.',
    s12_text: 'We may update these Terms & Conditions from time to time. Continued use means you accept those changes.',
    contact_email: 'support@rabtnaturals.in',
    contact_phone: '+91-7400070126',
  },
  page_shipping: {
    date: '29 July 2025',
    subtitle: 'We\'re committed to delivering your order in the fastest, safest, and most reliable way possible.',
    s1_items: 'Orders are processed within 24–48 business hours (Monday to Saturday, excluding public holidays).\nYou will receive an email and/or WhatsApp confirmation once your order is processed and shipped.',
    s2_items: 'Standard Delivery: 3–7 business days (depending on your location).\nExpress Delivery: 1–3 business days (only in selected pin codes, extra charges applicable).\nDelivery timelines may vary during sales, festive periods, or due to courier delays.',
    s3_items: 'Free Shipping on all prepaid orders above ₹499.\nA flat shipping fee of ₹49 is charged on orders below ₹499.\nCOD is available with an extra charge of ₹40.',
    s3_tip: 'Tip: Go prepaid on orders ₹499+ to get completely free shipping!',
    s4_text: 'We currently deliver across all major cities and towns in India. If your pin code is not serviceable, we will notify you immediately after order placement.',
    s5_items: 'Once your order is shipped, you will receive a tracking link via SMS / Email / WhatsApp.\nYou can also track your order under "My Orders" in your account section.',
    s6_items: 'Incorrect or incomplete shipping address\nNatural disasters, strikes, or lockdowns\nCourier partner delays',
    s7_text: 'If your order is returned to us due to non-availability or rejection, we will contact you for re-shipping (additional charges may apply).',
    contact_email: 'support@rabtnaturals.in',
    contact_wa: '+91-9755535872',
    contact_phone: '+91-7400070126',
  },
  page_refund: {
    date: '29 July 2025',
    subtitle: 'Your satisfaction is our priority. Here\'s exactly how refunds, returns, and replacements work at Rabt Naturals.',
    s1_accept: 'Damaged, defective, or expired product received\nWrong product delivered',
    s1_reject: 'Opened, used, or tampered products\nProducts ordered by mistake\nChange of mind after delivery',
    s2_items: 'Raise a return/refund request within 48 hours of delivery.\nEmail support@rabtnaturals.in or WhatsApp +91-9755535872 with: Order ID, Product photos (packaging + product + invoice), Reason for return.',
    s3_items: 'Prepaid Orders: Refund to original payment method within 5–7 working days.\nCOD Orders: Refund via bank transfer or UPI (details collected from you).\nYou can also choose a replacement or store credit coupon of the same value.',
    s4_items: 'Our courier partner will attempt pickup within 2–4 working days.\nReturned product must be in original condition (unused, all labels/packaging intact).\nIn rare cases, we may ask you to self-ship and reimburse courier charges.',
    s5_items: 'Orders can be cancelled only before they are shipped.\nOnce shipped, the order cannot be cancelled unless it meets the return conditions above.',
    s6_items: 'Refunds will not be issued if the product is found used, damaged by customer, or returned without approval.\nWe reserve the right to reject claims that do not meet our policy terms.',
    contact_email: 'support@rabtnaturals.in',
    contact_wa: '+91-9755535872',
    contact_phone: '+91-7400070126',
  },
}

const TABS = [
  { id: 'page_about',    icon: '🌿', label: 'About Us' },
  { id: 'page_privacy',  icon: '🔒', label: 'Privacy Policy' },
  { id: 'page_terms',    icon: '📜', label: 'Terms & Conditions' },
  { id: 'page_shipping', icon: '🚚', label: 'Shipping Policy' },
  { id: 'page_refund',   icon: '↩️', label: 'Refund Policy' },
]

export default function PagesManagerPage() {
  const [tab, setTab]     = useState('page_about')
  const [data, setData]   = useState<Record<string, any>>(DEFAULTS)
  const [saving, setSaving] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true); loadAll() }, [])

  async function loadAll() {
    const keys = TABS.map(t => t.id)
    const results = await Promise.all(
      keys.map(k => supabase.from('app_settings').select('value').eq('key', k).single())
    )
    const merged: Record<string, any> = { ...DEFAULTS }
    results.forEach((r, i) => {
      if (r.data?.value) {
        try { merged[keys[i]] = { ...DEFAULTS[keys[i]], ...JSON.parse(r.data.value) } } catch {}
      }
    })
    setData(merged)
  }

  async function save() {
    setSaving(true)
    await supabase.from('app_settings').upsert({ key: tab, value: JSON.stringify(data[tab]) })
    toast.success('Page content saved! ✅')
    setSaving(false)
  }

  function set(key: string, val: string) {
    setData(d => ({ ...d, [tab]: { ...d[tab], [key]: val } }))
  }

  const d = data[tab] || {}
  const inp: any = { background: 'var(--s2)', border: '1px solid var(--b2)', borderRadius: 8, padding: '8px 10px', color: 'var(--tx)', fontSize: 12.5, fontFamily: 'Outfit', outline: 'none', width: '100%' }
  const ta: any  = { ...inp, resize: 'vertical', lineHeight: 1.7 }
  const label    = (l: string) => <label style={{ fontSize: 10, fontWeight: 700, color: 'var(--mu2)', textTransform: 'uppercase' as const, marginBottom: 5, display: 'block', letterSpacing: '0.06em' }}>{l}</label>
  const field    = (l: string, k: string, rows?: number) => (
    <div>
      {label(l)}
      {rows
        ? <textarea rows={rows} value={d[k] || ''} onChange={e => set(k, e.target.value)} style={ta} />
        : <input value={d[k] || ''} onChange={e => set(k, e.target.value)} style={inp} />
      }
    </div>
  )
  const sectionHint = <div style={{ fontSize: 11, color: 'var(--mu)', marginTop: 4, lineHeight: 1.5 }}>Ek line = ek bullet point. Enter dabao nayi line ke liye.</div>

  if (!mounted) return null

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'Syne', fontSize: 22, fontWeight: 800 }}>📄 Pages <span style={{ color: 'var(--teal)' }}>Manager</span></h1>
          <p style={{ color: 'var(--mu)', fontSize: 12.5, marginTop: 4 }}>Website pages ka content yahan se edit karo — changes live ho jayenge.</p>
        </div>
        <button onClick={save} disabled={saving} style={{ padding: '9px 22px', background: saving ? 'var(--s2)' : 'linear-gradient(135deg,#0197a6,#017d89)', border: 'none', borderRadius: 10, color: saving ? 'var(--mu)' : '#fff', fontWeight: 700, fontSize: 13, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'Outfit' }}>
          {saving ? 'Saving…' : '💾 Save Page'}
        </button>
      </div>

      {/* Page Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px', background: tab === t.id ? 'var(--teal)' : 'var(--s2)', border: `1px solid ${tab === t.id ? 'transparent' : 'var(--b1)'}`, borderRadius: 10, color: tab === t.id ? '#fff' : 'var(--mu2)', fontWeight: tab === t.id ? 700 : 500, fontSize: 13, cursor: 'pointer', fontFamily: 'Outfit', whiteSpace: 'nowrap', flexShrink: 0 }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── ABOUT US ── */}
      {tab === 'page_about' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(400px,1fr))', gap: 16 }}>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>🏠 Hero Section</div>
            {field('Hero Title', 'hero_title')}
            {field('Hero Subtitle / Tagline', 'hero_subtitle', 3)}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📊 Stats (4 Cards)</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 8 }}>
              {[1,2,3,4].map(n => <>
                <div key={`n${n}`}>{label(`Stat ${n} Number`)} <input value={d[`stat${n}_num`] || ''} onChange={e => set(`stat${n}_num`, e.target.value)} style={inp} /></div>
                <div key={`l${n}`}>{label(`Stat ${n} Label`)} <input value={d[`stat${n}_label`] || ''} onChange={e => set(`stat${n}_label`, e.target.value)} style={inp} /></div>
              </>)}
            </div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14, gridColumn: '1 / -1' }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📖 Our Story</div>
            {field('Paragraph 1', 'story_para1', 4)}
            {field('Paragraph 2', 'story_para2', 4)}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>🫀 Our Values</div>
            {field('Values (comma separated)', 'values', 3)}
            <div style={{ fontSize: 11, color: 'var(--mu)' }}>e.g. Transparency 🔍,Sustainability 🌿,Cruelty Free 🐰</div>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>🎯 Bottom CTA</div>
            {field('CTA Title', 'cta_title')}
            {field('CTA Subtitle', 'cta_subtitle', 3)}
            {field('CTA Tagline (italic)', 'cta_tagline')}
          </div>
        </div>
      )}

      {/* ── PRIVACY POLICY ── */}
      {tab === 'page_privacy' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(400px,1fr))', gap: 16 }}>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📋 Header</div>
            {field('Effective Date', 'date')}
            {field('Subtitle', 'subtitle', 2)}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📞 Contact Details</div>
            {field('Email', 'contact_email')}
            {field('WhatsApp', 'contact_wa')}
            {field('Phone', 'contact_phone')}
          </div>

          {[
            { key: 's1_items', label: '1. Information We Collect', rows: 6 },
            { key: 's2_items', label: '2. How We Use Your Information', rows: 5 },
            { key: 's3_items', label: '3. Sharing Your Information', rows: 4 },
            { key: 's4_items', label: '4. Your Rights & Choices', rows: 4 },
            { key: 's5_text',  label: '5. Data Security', rows: 3 },
            { key: 's6_text',  label: "6. Children's Privacy", rows: 2 },
            { key: 's7_text',  label: '7. Updates to Policy', rows: 2 },
          ].map(s => (
            <div key={s.key} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 800, color: 'var(--mu2)', marginBottom: 4 }}>{s.label}</div>
              <textarea rows={s.rows} value={d[s.key] || ''} onChange={e => set(s.key, e.target.value)} style={ta} />
              {s.key.endsWith('items') && sectionHint}
            </div>
          ))}
        </div>
      )}

      {/* ── TERMS ── */}
      {tab === 'page_terms' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(400px,1fr))', gap: 16 }}>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📋 Header</div>
            {field('Effective Date', 'date')}
            {field('Subtitle', 'subtitle', 2)}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📞 Contact Details</div>
            {field('Email', 'contact_email')}
            {field('Phone', 'contact_phone')}
          </div>

          {[
            { key: 's1_text',  label: '1. Acceptance of Terms', rows: 3, isText: true },
            { key: 's2_items', label: '2. Products & Services', rows: 4 },
            { key: 's3_items', label: '3. Orders & Payments', rows: 4 },
            { key: 's4_items', label: '4. Pricing & Taxes', rows: 3 },
            { key: 's5_items', label: '5. Shipping & Delivery', rows: 3 },
            { key: 's6_items', label: '6. Returns & Refunds', rows: 3 },
            { key: 's7_items', label: '7. Intellectual Property', rows: 3 },
            { key: 's8_items', label: '8. Limitation of Liability', rows: 3 },
            { key: 's9_items', label: '9. User Conduct (do not list)', rows: 3 },
            { key: 's10_text', label: '10. Privacy', rows: 2, isText: true },
            { key: 's11_text', label: '11. Governing Law', rows: 2, isText: true },
            { key: 's12_text', label: '12. Changes to Terms', rows: 2, isText: true },
          ].map(s => (
            <div key={s.key} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 800, color: 'var(--mu2)', marginBottom: 4 }}>{s.label}</div>
              <textarea rows={s.rows} value={d[s.key] || ''} onChange={e => set(s.key, e.target.value)} style={ta} />
              {!s.isText && sectionHint}
            </div>
          ))}
        </div>
      )}

      {/* ── SHIPPING ── */}
      {tab === 'page_shipping' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(400px,1fr))', gap: 16 }}>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📋 Header</div>
            {field('Effective Date', 'date')}
            {field('Subtitle', 'subtitle', 2)}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📞 Contact Details</div>
            {field('Email', 'contact_email')}
            {field('WhatsApp', 'contact_wa')}
            {field('Phone', 'contact_phone')}
          </div>

          {[
            { key: 's1_items', label: '1. Order Processing Time', rows: 3 },
            { key: 's2_items', label: '2. Shipping Time & Delivery', rows: 4 },
            { key: 's3_items', label: '3. Shipping Charges', rows: 3 },
            { key: 's3_tip',   label: '3. Tip / Highlight Box', rows: 2, isText: true },
            { key: 's4_text',  label: '4. Delivery Areas', rows: 3, isText: true },
            { key: 's5_items', label: '5. Tracking Your Order', rows: 3 },
            { key: 's6_items', label: '6. Delays (cause list)', rows: 3 },
            { key: 's7_text',  label: '7. Undelivered / Returned Orders', rows: 3, isText: true },
          ].map(s => (
            <div key={s.key} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 800, color: 'var(--mu2)', marginBottom: 4 }}>{s.label}</div>
              <textarea rows={s.rows} value={d[s.key] || ''} onChange={e => set(s.key, e.target.value)} style={ta} />
              {!s.isText && sectionHint}
            </div>
          ))}
        </div>
      )}

      {/* ── REFUND ── */}
      {tab === 'page_refund' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(400px,1fr))', gap: 16 }}>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📋 Header</div>
            {field('Effective Date', 'date')}
            {field('Subtitle', 'subtitle', 2)}
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ fontFamily: 'Syne', fontSize: 14, fontWeight: 800, color: 'var(--teal)', marginBottom: 4 }}>📞 Contact Details</div>
            {field('Email', 'contact_email')}
            {field('WhatsApp', 'contact_wa')}
            {field('Phone', 'contact_phone')}
          </div>

          {[
            { key: 's1_accept', label: '1. Acceptable Returns (✅ accept list)', rows: 3 },
            { key: 's1_reject', label: '1. Non-Acceptable Returns (❌ reject list)', rows: 3 },
            { key: 's2_items',  label: '2. Time Window & Process', rows: 4 },
            { key: 's3_items',  label: '3. Refund Process', rows: 4 },
            { key: 's4_items',  label: '4. Product Pickup', rows: 3 },
            { key: 's5_items',  label: '5. Order Cancellations', rows: 3 },
            { key: 's6_items',  label: '6. Important Notes', rows: 3 },
          ].map(s => (
            <div key={s.key} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 800, color: 'var(--mu2)', marginBottom: 4 }}>{s.label}</div>
              <textarea rows={s.rows} value={d[s.key] || ''} onChange={e => set(s.key, e.target.value)} style={ta} />
              {sectionHint}
            </div>
          ))}
        </div>
      )}

      {/* Sticky save bar */}
      <div style={{ position: 'sticky', bottom: 16, display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
        <button onClick={save} disabled={saving} style={{ padding: '12px 32px', background: saving ? 'var(--s2)' : 'linear-gradient(135deg,#0197a6,#017d89)', border: 'none', borderRadius: 12, color: saving ? 'var(--mu)' : '#fff', fontWeight: 800, fontSize: 14, cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'Syne', boxShadow: saving ? 'none' : '0 4px 20px rgba(1,151,166,0.35)' }}>
          {saving ? 'Saving…' : `💾 Save ${TABS.find(t => t.id === tab)?.label}`}
        </button>
      </div>
    </div>
  )
}
