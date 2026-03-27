'use client'
import { useEffect, useState } from 'react'
import PolicyPage from '@/components/common/PolicyPage'

const HQ = 'https://admin.rabtnaturals.com'

const DEFAULTS = {
  date: '29 July 2025',
  subtitle: "We're committed to delivering your order in the fastest, safest, and most reliable way possible.",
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
}

function toLines(str) { return (str || '').split('\n').map(s => s.trim()).filter(Boolean) }

function buildProps(d) {
  const email = d.contact_email || DEFAULTS.contact_email
  const wa    = d.contact_wa    || DEFAULTS.contact_wa
  const phone = d.contact_phone || DEFAULTS.contact_phone

  return {
    icon: '🚚',
    title: 'Shipping Policy',
    subtitle: d.subtitle || DEFAULTS.subtitle,
    date: d.date || DEFAULTS.date,
    quickCards: [
      { icon: '⚡', label: 'Processing',    value: '24–48 hours' },
      { icon: '📦', label: 'Standard',      value: '3–7 business days' },
      { icon: '🚀', label: 'Express',       value: '1–3 business days' },
      { icon: '🆓', label: 'Free Shipping', value: 'Orders above ₹499' },
    ],
    sections: [
      { icon: '⏱️', title: '1. Order Processing Time',       items: toLines(d.s1_items) },
      { icon: '🗓️', title: '2. Shipping Time & Delivery',   items: toLines(d.s2_items) },
      {
        icon: '💰', title: '3. Shipping Charges',
        items: toLines(d.s3_items),
        highlight: `💡 ${d.s3_tip || DEFAULTS.s3_tip}`,
      },
      { icon: '🗺️', title: '4. Delivery Areas',             intro: d.s4_text || DEFAULTS.s4_text },
      { icon: '🔍', title: '5. Tracking Your Order',         items: toLines(d.s5_items) },
      {
        icon: '⚠️', title: '6. Delays & Delivery Issues',
        intro: 'We do our best to ensure timely delivery, but we are not liable for delays caused by:',
        items: toLines(d.s6_items),
        highlight: 'In such cases, our team will keep you updated and ensure the issue is resolved at the earliest.',
      },
      { icon: '↩️', title: '7. Undelivered or Returned Orders', intro: d.s7_text || DEFAULTS.s7_text },
    ],
    contact: {
      title: '8. 📞 Need Help?',
      subtitle: 'If you have any questions or issues related to shipping, feel free to contact us:',
      items: [
        { icon: '📧', label: email,              href: `mailto:${email}` },
        { icon: '💬', label: `${wa} (WhatsApp)`, href: `https://wa.me/${wa.replace(/\D/g,'')}` },
        { icon: '📞', label: phone,              href: `tel:${phone.replace(/\s/g,'')}` },
      ],
    },
  }
}

export default function ShippingPolicy() {
  const [props, setProps] = useState(() => buildProps(DEFAULTS))

  useEffect(() => {
    fetch(`${HQ}/api/page-content?key=page_shipping`)
      .then(r => r.ok ? r.json() : {})
      .then(remote => { if (remote && Object.keys(remote).length) setProps(buildProps({ ...DEFAULTS, ...remote })) })
      .catch(() => {})
  }, [])

  return <PolicyPage {...props} />
}
