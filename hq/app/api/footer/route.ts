import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export const DEFAULT_FOOTER = {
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

export async function GET() {
  try {
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', 'footer_config')
      .single()

    const footer = data?.value
      ? { ...DEFAULT_FOOTER, ...JSON.parse(data.value) }
      : DEFAULT_FOOTER

    return NextResponse.json(footer, {
      headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' },
    })
  } catch {
    return NextResponse.json(DEFAULT_FOOTER)
  }
}
