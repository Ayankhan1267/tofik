'use client'
import { useEffect, useState } from 'react'
import PolicyPage from '@/components/common/PolicyPage'

const HQ = 'https://admin.rabtnaturals.com'

const DEFAULTS = {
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
}

function toLines(str) { return (str || '').split('\n').map(s => s.trim()).filter(Boolean) }

function buildProps(d) {
  const email = d.contact_email || DEFAULTS.contact_email
  const wa    = d.contact_wa    || DEFAULTS.contact_wa
  const phone = d.contact_phone || DEFAULTS.contact_phone

  return {
    icon: '🔒',
    title: 'Privacy Policy',
    subtitle: d.subtitle || DEFAULTS.subtitle,
    date: d.date || DEFAULTS.date,
    quickCards: [
      { icon: '🚫', label: 'We Never',  value: 'Sell your data' },
      { icon: '🔐', label: 'SSL',       value: 'Encrypted & Secure' },
      { icon: '✉️', label: 'Opt-Out',   value: 'Anytime, always' },
      { icon: '📧', label: 'Support',   value: email },
    ],
    sections: [
      {
        icon: '📋', title: '1. Information We Collect',
        intro: 'We may collect the following types of information:',
        items: toLines(d.s1_items),
      },
      {
        icon: '⚙️', title: '2. How We Use Your Information',
        intro: 'We use your information to:',
        items: toLines(d.s2_items),
      },
      {
        icon: '🤝', title: '3. Sharing Your Information',
        intro: 'We never sell your personal data. However, we may share it with:',
        items: toLines(d.s3_items),
      },
      {
        icon: '⚖️', title: '4. Your Rights & Choices',
        intro: 'You have the right to:',
        items: toLines(d.s4_items),
        highlight: `📧 To exercise your rights, email us at: ${email}`,
      },
      { icon: '🛡️', title: '5. Data Security',          intro: d.s5_text || DEFAULTS.s5_text },
      { icon: '👶', title: "6. Children's Privacy",      intro: d.s6_text || DEFAULTS.s6_text },
      { icon: '🔄', title: '7. Updates to This Policy',  intro: d.s7_text || DEFAULTS.s7_text },
    ],
    contact: {
      title: '8. 📞 Contact Us',
      subtitle: "Have concerns about our Privacy Policy? We're here to help.",
      items: [
        { icon: '📧', label: email,              href: `mailto:${email}` },
        { icon: '💬', label: `${wa} (WhatsApp)`, href: `https://wa.me/${wa.replace(/\D/g,'')}` },
        { icon: '📞', label: phone,              href: `tel:${phone.replace(/\s/g,'')}` },
      ],
    },
  }
}

export default function PrivacyPolicy() {
  const [props, setProps] = useState(() => buildProps(DEFAULTS))

  useEffect(() => {
    fetch(`${HQ}/api/page-content?key=page_privacy`)
      .then(r => r.ok ? r.json() : {})
      .then(remote => { if (remote && Object.keys(remote).length) setProps(buildProps({ ...DEFAULTS, ...remote })) })
      .catch(() => {})
  }, [])

  return <PolicyPage {...props} />
}
