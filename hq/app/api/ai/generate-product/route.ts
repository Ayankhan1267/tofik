import { NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

export async function POST(req: Request) {
  try {
    const { name, category, keyIngredients, targetConcerns } = await req.json()
    if (!name) return NextResponse.json({ error: 'Product name required' }, { status: 400 })

    const prompt = `You are a skincare product expert and SEO copywriter for Rabt Naturals — an Indian skincare brand that uses ancient Indian grains (masoor dal, moong dal, chana, oats, rice, urad dal) combined with modern science.

Generate complete product content for:
Product Name: ${name}
Category: ${category || 'skincare'}
Key Ingredients: ${keyIngredients || 'not specified'}
Target Concerns: ${targetConcerns || 'general skin health'}

Return ONLY a valid JSON object with this exact structure:
{
  "shortDescription": "1-2 sentence compelling description (max 120 chars)",
  "longDescription": "3-4 paragraph detailed description explaining benefits, how it works, skin science behind it. SEO optimized.",
  "seoTitle": "SEO title (max 60 chars)",
  "seoDescription": "Meta description (max 160 chars)",
  "keyBenefits": ["benefit 1", "benefit 2", "benefit 3", "benefit 4", "benefit 5"],
  "skinConcerns": ["concern1", "concern2", "concern3"],
  "skinType": ["all skin types"],
  "ingredients": [
    {"name": "Ingredient Name", "purpose": "What it does for skin (1-2 sentences)", "concentration": "2%", "featured": true},
    {"name": "Ingredient 2", "purpose": "purpose", "concentration": "", "featured": false}
  ],
  "keyIngredients": ["ingredient1", "ingredient2", "ingredient3"],
  "howToUse": [
    {"step": 1, "instruction": "Step instruction"},
    {"step": 2, "instruction": "Step instruction"},
    {"step": 3, "instruction": "Step instruction"}
  ],
  "faqs": [
    {"question": "Q1?", "answer": "A1.", "order": 1},
    {"question": "Q2?", "answer": "A2.", "order": 2},
    {"question": "Q3?", "answer": "A3.", "order": 3}
  ],
  "attributes": {
    "paraben_free": true,
    "sulfate_free": true,
    "clinically_tested": true,
    "cruelty_free": true,
    "vegan": true,
    "dermatologist_tested": true
  }
}

Make all content specific, authentic, and relevant to the actual product ingredients. Use Indian skincare context where appropriate.`

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    })

    const content = response.choices[0].message.content
    if (!content) throw new Error('No content returned from AI')
    const data = JSON.parse(content)
    return NextResponse.json(data)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
