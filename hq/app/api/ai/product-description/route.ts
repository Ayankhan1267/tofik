import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const SYSTEM_PROMPT = `You are an expert SEO copywriter for Rabt Naturals, a premium Indian skincare brand that uses traditional pulses and grains (masoor/red lentil, moong/green gram, chana/chickpea, urad/black lentil, rice, oats, barley, wheat) as key ingredients. Write compelling, SEO-friendly product descriptions that highlight natural ingredients, Indian heritage, and modern skincare science. Always be authentic, avoid generic buzzwords, and write specifically for Indian consumers. Respond in valid JSON only.`

export async function POST(req: NextRequest) {
  try {
    const { productName, ingredients, keyBenefits, skinType, category, tone = 'friendly' } = await req.json()

    if (!productName) return NextResponse.json({ error: 'Product name required' }, { status: 400 })

    const prompt = `Generate SEO-optimized content for this Rabt Naturals skincare product:

Product Name: ${productName}
Category: ${category || 'Skincare'}
Key Ingredients: ${ingredients || 'Natural pulses and grains'}
Key Benefits: ${keyBenefits || 'Skin improvement'}
Skin Type: ${skinType || 'All skin types'}
Tone: ${tone}

Respond with ONLY valid JSON (no markdown, no code blocks):
{
  "shortDescription": "50-80 word catchy description",
  "longDescription": "150-200 word detailed SEO-friendly description",
  "metaTitle": "SEO meta title under 60 characters",
  "metaDescription": "SEO meta description 150-160 characters",
  "bulletPoints": ["benefit 1", "benefit 2", "benefit 3", "benefit 4", "benefit 5"],
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5", "keyword6", "keyword7", "keyword8", "keyword9", "keyword10"]
}`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY || '',
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: prompt }]
      })
    })

    if (!response.ok) {
      const err = await response.text()
      throw new Error(`AI API error: ${err}`)
    }

    const aiData = await response.json()
    const text = aiData.content?.[0]?.text || ''

    let parsed
    try {
      parsed = JSON.parse(text)
    } catch {
      // Try to extract JSON from response
      const match = text.match(/\{[\s\S]*\}/)
      if (match) parsed = JSON.parse(match[0])
      else throw new Error('Failed to parse AI response')
    }

    return NextResponse.json({ success: true, data: parsed })
  } catch (e: any) {
    // Fallback template-based generation
    const { productName, ingredients, keyBenefits, skinType, category } = await req.json().catch(() => ({}))
    const fallback = {
      shortDescription: `${productName} is a premium ${category || 'skincare'} product by Rabt Naturals, formulated with ${ingredients || 'natural Indian ingredients'} for ${skinType || 'all skin types'}. Experience the power of traditional Indian botanicals in every application.`,
      longDescription: `Introducing ${productName} by Rabt Naturals — where ancient Indian wisdom meets modern skincare science. Crafted with carefully sourced ${ingredients || 'natural pulses and grains'}, this ${category || 'skincare'} formula delivers ${keyBenefits || 'visible skin improvement'}. Suitable for ${skinType || 'all skin types'}, our dermatologist-tested formula is free from harmful chemicals, parabens, and sulfates. Experience the transformative power of traditional Indian skincare — clean, effective, and rooted in nature.`,
      metaTitle: `${productName} — Natural ${category || 'Skincare'} | Rabt Naturals`,
      metaDescription: `Buy ${productName} by Rabt Naturals. Made with ${ingredients || 'natural Indian ingredients'} for ${skinType || 'all skin types'}. Paraben-free, dermatologist tested. Shop now.`,
      bulletPoints: [
        `Formulated with ${ingredients || 'natural pulses and grains'}`,
        `Suitable for ${skinType || 'all skin types'}`,
        'Free from parabens, sulfates & harmful chemicals',
        'Dermatologist tested & clinically safe',
        'Rooted in traditional Indian skincare wisdom'
      ],
      keywords: [
        `${productName?.toLowerCase()} india`,
        `best ${category?.toLowerCase() || 'skincare'} india`,
        'natural skincare india',
        'rabt naturals',
        `${skinType?.toLowerCase() || 'all skin'} skincare`,
        'indian skincare brand',
        'natural ingredients skincare',
        'paraben free skincare',
        `${category?.toLowerCase() || 'skincare'} for indian skin`,
        'traditional skincare india'
      ]
    }
    return NextResponse.json({ success: true, data: fallback, fallback: true })
  }
}
