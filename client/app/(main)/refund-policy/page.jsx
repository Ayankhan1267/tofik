'use client'
import { useEffect, useState } from 'react'
import PolicyPage from '@/components/common/PolicyPage'

const HQ = 'https://admin.rabtnaturals.com'

const DEFAULTS = {
  date: '29 July 2025',
  subtitle: "Your satisfaction is our priority. Here's exactly how refunds, returns, and replacements work at Rabt Naturals.",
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
}

function toLines(str) { return (str || '').split('\n').map(s => s.trim()).filter(Boolean) }

function buildProps(d) {
  const email = d.contact_email || DEFAULTS.contact_email
  const wa    = d.contact_wa    || DEFAULTS.contact_wa
  const phone = d.contact_phone || DEFAULTS.contact_phone

  return {
    icon: '↩️',
    title: 'Refund & Return Policy',
    subtitle: d.subtitle || DEFAULTS.subtitle,
    date: d.date || DEFAULTS.date,
    quickCards: [
      { icon: '⏰', label: 'Return Window', value: 'Within 48 hrs' },
      { icon: '💳', label: 'Refund',         value: '5–7 working days' },
      { icon: '🔄', label: 'Replacement',    value: 'Available' },
      { icon: '❌', label: 'Cancellation',   value: 'Before shipment only' },
    ],
    sections: [
      {
        icon: '✅', title: '1. Return Eligibility',
        subs: [
          {
            label: '✅ We accept returns for:',
            items: toLines(d.s1_accept),
            color: '#059669',
          },
          {
            label: '❌ We do not accept returns for:',
            items: toLines(d.s1_reject),
            color: '#dc2626',
          },
        ],
      },
      {
        icon: '⏰', title: '2. Time Window for Return / Replacement',
        items: toLines(d.s2_items),
      },
      {
        icon: '💳', title: '3. Refund Process',
        intro: 'If your return is approved:',
        items: toLines(d.s3_items),
      },
      {
        icon: '🏠', title: '4. Product Pickup',
        intro: 'In eligible cases:',
        items: toLines(d.s4_items),
      },
      {
        icon: '🚫', title: '5. Order Cancellations',
        items: toLines(d.s5_items),
      },
      {
        icon: '📝', title: '6. Important Notes',
        items: toLines(d.s6_items),
      },
    ],
    contact: {
      title: '7. 📞 Need Help?',
      subtitle: "For any queries regarding refunds and returns, we're just a message away:",
      items: [
        { icon: '📧', label: email,              href: `mailto:${email}` },
        { icon: '💬', label: `${wa} (WhatsApp)`, href: `https://wa.me/${wa.replace(/\D/g,'')}` },
        { icon: '📞', label: phone,              href: `tel:${phone.replace(/\s/g,'')}` },
      ],
    },
  }
}

export default function RefundPolicy() {
  const [props, setProps] = useState(() => buildProps(DEFAULTS))

  useEffect(() => {
    fetch(`${HQ}/api/page-content?key=page_refund`)
      .then(r => r.ok ? r.json() : {})
      .then(remote => { if (remote && Object.keys(remote).length) setProps(buildProps({ ...DEFAULTS, ...remote })) })
      .catch(() => {})
  }, [])

  return <PolicyPage {...props} />
}
