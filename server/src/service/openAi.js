import OpenAI from 'openai'
import config from '../config/config.js'
import { SKIN_ANALYSIS_SYSTEM_PROMPT, PRODUCT_RECOMMENDATION_SYSTEM_PROMPT } from '../util/systemPrompt.js'

const openai = new OpenAI({
    apiKey: config.openai.apiKey
})

export const analyzeSkinFromImages = async ({ description, imageUrls = [], userInfo = {} }) => {
    try {
        const messageContent = [
            {
                type: 'text',
                text: `Please analyze this customer's skin based on the following information:

CUSTOMER DESCRIPTION:
${description || 'No description provided'}

ADDITIONAL INFORMATION:
- Age: ${userInfo.age || 'Not specified'}
- Current concerns: ${userInfo.concerns || 'See description'}

${imageUrls.length > 0 ? 'SKIN IMAGES: Provided below for visual analysis' : 'No images provided - analyze based on description only'}

Please provide a comprehensive skin analysis in the JSON format specified.`
            }
        ]

        if (imageUrls && imageUrls.length > 0) {
            for (const imageUrl of imageUrls) {
                messageContent.push({
                    type: 'image_url',
                    image_url: {
                        url: imageUrl,
                        detail: 'high'
                    }
                })
            }
        }

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: SKIN_ANALYSIS_SYSTEM_PROMPT
                },
                {
                    role: 'user',
                    content: messageContent
                }
            ],
            max_tokens: 1000,
            temperature: 0.3,
            response_format: { type: 'json_object' }
        })

        const aiResponse = response.choices[0].message.content
        const skinData = JSON.parse(aiResponse)

        if (!skinData.skinType) {
            skinData.skinType = 'normal'
        }

        if (!skinData.skinConcerns || !Array.isArray(skinData.skinConcerns)) {
            skinData.skinConcerns = []
        }

        return {
            success: true,
            data: skinData,
            tokensUsed: response.usage.total_tokens
        }
    } catch (error) {
        console.error('OpenAI Skin Analysis Error:', error)

        return {
            success: false,
            error: error.message,
            data: {
                skinType: 'normal',
                skinConcerns: [],
                currentSkincare: description || 'Basic skincare routine',
                allergies: 'No known allergies reported',
                skinGoals: 'General skin health improvement',
                diet: 'Standard diet, no specific restrictions mentioned',
                waterIntake: 'Water intake not specified, hydration status unclear',
                stressLevel: 'moderate',
                junkIntake: 'moderate',
                sugarIntake: 'moderate'
            }
        }
    }
}

export const getProductRecommendations = async (skinProfile, availableProducts) => {
    try {
        const userMessage = `CUSTOMER SKIN PROFILE:
- Skin Type: ${skinProfile.skinType}
- Skin Concerns: ${skinProfile.skinConcerns.join(', ')}
- Skin Goals: ${skinProfile.skinGoals || 'General skin health'}
- Allergies: ${skinProfile.allergies || 'None'}

AVAILABLE PRODUCTS:
${availableProducts.map((p) => `- ID: ${p._id}, Name: ${p.name}, Category: ${p.category}, For: ${p.skinType?.join(', ') || 'All'}, Benefits: ${p.keyBenefits?.join(', ') || 'N/A'}`).join('\n')}

Please recommend the best products for this customer.`

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: PRODUCT_RECOMMENDATION_SYSTEM_PROMPT
                },
                {
                    role: 'user',
                    content: userMessage
                }
            ],
            max_tokens: 1000,
            temperature: 0.4,
            response_format: { type: 'json_object' }
        })

        const aiResponse = response.choices[0].message.content
        const parsed = JSON.parse(aiResponse)

        const recommendations = Array.isArray(parsed)
            ? parsed
            : (parsed.recommendations || [])

        return {
            success: true,
            recommendations,
            tokensUsed: response.usage.total_tokens
        }
    } catch (error) {
        console.error('OpenAI Product Recommendation Error:', error)

        return {
            success: false,
            error: error.message,
            recommendations: []
        }
    }
}

export const generateRoutineSuggestions = async (skinProfile) => {
    try {
        const userMessage = `Create a personalized skincare routine for:
- Skin Type: ${skinProfile.skinType}
- Concerns: ${skinProfile.skinConcerns.join(', ')}
- Goals: ${skinProfile.skinGoals || 'General skin health'}

Please suggest morning, evening, and night routines with specific product types and steps.`

        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [
                {
                    role: 'system',
                    content: `You are a skincare expert. Create a detailed routine in JSON format:
{
  "morning": [{"step": 1, "productType": "string", "description": "string"}],
  "evening": [{"step": 1, "productType": "string", "description": "string"}],
  "night": [{"step": 1, "productType": "string", "description": "string"}]
}`
                },
                {
                    role: 'user',
                    content: userMessage
                }
            ],
            max_tokens: 1500,
            temperature: 0.5,
            response_format: { type: 'json_object' }
        })

        const routineSuggestions = JSON.parse(response.choices[0].message.content)

        return {
            success: true,
            routine: routineSuggestions,
            tokensUsed: response.usage.total_tokens
        }
    } catch (error) {
        console.error('OpenAI Routine Generation Error:', error)

        return {
            success: false,
            error: error.message,
            routine: {
                morning: [],
                evening: [],
                night: []
            }
        }
    }
}

export default {
    analyzeSkinFromImages,
    getProductRecommendations,
    generateRoutineSuggestions
}

