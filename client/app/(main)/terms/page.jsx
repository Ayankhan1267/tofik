'use client'
import { useEffect, useState } from 'react'
import PolicyPage from '@/components/common/PolicyPage'

const HQ = 'https://admin.rabtnaturals.com'

const DEFAULTS = {
  date: '29 July 2025',
  subtitle: 'By using Rabt Naturals, you agree to these terms. Please read them carefully.',
  s1_text:  'By using our website or placing an order, you confirm that you are at least 18 years old and legally capable of entering into a binding contract.',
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
}

function toLines(str) { return (str || '').split('\n').map(s => s.trim()).filter(Boolean) }

function buildProps(d) {
  const email = d.contact_email || DEFAULTS.contact_email
  const phone = d.contact_phone || DEFAULTS.contact_phone

  return {
    icon: '📜',
    title: 'Terms & Conditions',
    subtitle: d.subtitle || DEFAULTS.subtitle,
    date: d.date || DEFAULTS.date,
    quickCards: [
      { icon: '🔞', label: 'Eligibility',  value: '18+ years' },
      { icon: '🇮🇳', label: 'Currency',    value: 'INR (₹) incl. GST' },
      { icon: '📦', label: 'Dispatch',     value: '1–2 business days' },
      { icon: '⚖️', label: 'Jurisdiction', value: 'Laws of India' },
    ],
    sections: [
      { icon: '✅', title: '1. Acceptance of Terms',       intro: d.s1_text  || DEFAULTS.s1_text },
      { icon: '🛍️', title: '2. Products & Services',       items: toLines(d.s2_items) },
      { icon: '💳', title: '3. Orders & Payments',         items: toLines(d.s3_items) },
      { icon: '🏷️', title: '4. Pricing & Taxes',           items: toLines(d.s4_items) },
      { icon: '🚚', title: '5. Shipping & Delivery',       items: toLines(d.s5_items) },
      { icon: '↩️', title: '6. Returns & Refunds',         items: toLines(d.s6_items) },
      { icon: '©️', title: '7. Intellectual Property',     items: toLines(d.s7_items) },
      { icon: '⚠️', title: '8. Limitation of Liability',   items: toLines(d.s8_items) },
      {
        icon: '🙅', title: '9. User Conduct',
        intro: 'You agree not to:',
        items: toLines(d.s9_items),
        highlight: 'We reserve the right to block users who violate these terms.',
      },
      { icon: '🔒', title: '10. Privacy',         intro: d.s10_text || DEFAULTS.s10_text },
      { icon: '⚖️', title: '11. Governing Law',   intro: d.s11_text || DEFAULTS.s11_text },
      { icon: '🔄', title: '12. Changes to Terms', intro: d.s12_text || DEFAULTS.s12_text },
    ],
    contact: {
      title: '📞 Contact Us',
      subtitle: 'For any queries regarding these Terms, reach out to us:',
      items: [
        { icon: '📧', label: email, href: `mailto:${email}` },
        { icon: '📞', label: phone, href: `tel:${phone.replace(/\s/g,'')}` },
      ],
    },
  }
}

export default function TermsAndConditions() {
  const [props, setProps] = useState(() => buildProps(DEFAULTS))

  useEffect(() => {
    fetch(`${HQ}/api/page-content?key=page_terms`)
      .then(r => r.ok ? r.json() : {})
      .then(remote => { if (remote && Object.keys(remote).length) setProps(buildProps({ ...DEFAULTS, ...remote })) })
      .catch(() => {})
  }, [])

  return <PolicyPage {...props} />
}
