import mongoose from 'mongoose'
import config from '../config/config.js'
import userModel from '../models/user.model.js'
import consultationModel from '../models/consultation.model.js'
import skinProfileModel from '../models/skinProfile.model.js'
import productModel from '../models/product.model.js'
import { analyzeSkinFromImages, getProductRecommendations } from '../service/openAi.js'
import { EUserRole } from '../constant/application.js'

const testUser = {
    phoneNumber: '+919999888877',
    firstName: 'Test',
    lastName: 'User',
    email: 'testuser@example.com',
    role: EUserRole.USER
}

const testConsultation = {
    fullName: 'Test',
    lastName: 'User',
    age: 28,
    address: {
        street: '123 Test Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        country: 'India'
    },
    description: `I have been struggling with acne breakouts for the past 6 months. My skin gets very oily, especially in the T-zone by afternoon. I also have some dark spots from previous acne. I currently just use a basic face wash twice a day and sometimes moisturizer. I eat a lot of fast food due to my busy work schedule and probably don't drink enough water - maybe 3-4 glasses a day. My work is quite stressful with long hours. I want to get clear skin and reduce the dark spots. I don't have any known allergies.`,
    scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    scheduledTime: '18:00',
    images: []
}

async function runTest() {
    try {
        console.log('🚀 Starting AI Recommendation Test...\n')

        await mongoose.connect(config.database.url)
        console.log('✅ Connected to MongoDB\n')

        console.log('Step 1: Creating test user...')
        let user = await userModel.findOne({ phoneNumber: testUser.phoneNumber })

        if (!user) {
            user = await userModel.create(testUser)
            console.log(`✅ User created: ${user.firstName} ${user.lastName} (${user.phoneNumber})\n`)
        } else {
            console.log(`✅ User already exists: ${user.firstName} ${user.lastName}\n`)
        }

        console.log('Step 2: Creating consultation...')
        const consultation = await consultationModel.create({
            user: user._id,
            ...testConsultation,
            payment: {
                amount: 0,
                status: 'success'
            }
        })
        console.log(`✅ Consultation created: ${consultation.consultationNumber}`)
        console.log(`   Description: ${consultation.description.substring(0, 100)}...\n`)

        console.log('Step 3: Running AI skin analysis...')
        console.log('   Analyzing description (text-only analysis)...')

        const aiAnalysis = await analyzeSkinFromImages({
            description: consultation.description,
            imageUrls: [],
            userInfo: {
                age: consultation.age,
                concerns: 'Acne and dark spots'
            }
        })

        if (!aiAnalysis.success) {
            console.error('❌ AI Analysis failed:', aiAnalysis.error)
            console.log('\n⚠️  Make sure OPENAI_API_KEY is set in .env file')
            process.exit(1)
        }

        console.log('✅ AI Analysis completed!')
        console.log(`   Tokens used: ${aiAnalysis.tokensUsed}`)
        console.log('\n📊 Extracted Skin Data:')
        console.log(JSON.stringify(aiAnalysis.data, null, 2))

        console.log('\nStep 4: Creating/updating skin profile...')

        let skinProfile = await skinProfileModel.findOne({ user: user._id })

        if (skinProfile) {
            console.log('   Existing profile found, updating with new data...')
            skinProfile.consultation = consultation._id
            skinProfile.aiExtractedData = {
                ...aiAnalysis.data,
                extractedAt: new Date()
            }
            await skinProfile.save()
            console.log('✅ Skin profile updated\n')
        } else {
            skinProfile = await skinProfileModel.create({
                user: user._id,
                consultation: consultation._id,
                aiExtractedData: {
                    ...aiAnalysis.data,
                    extractedAt: new Date()
                }
            })
            console.log('✅ Skin profile created\n')
        }

        console.log('Step 5: Fetching available products from catalog...')
        const availableProducts = await productModel.find({
            status: 'active',
            'variants.0': { $exists: true }
        }).select('name category skinType skinConcerns keyBenefits ingredients')

        console.log(`✅ Found ${availableProducts.length} active products in catalog\n`)

        if (availableProducts.length === 0) {
            console.log('⚠️  No products found in database. Skipping product recommendations.')
        } else {
            console.log('Step 6: Getting AI product recommendations...')
            console.log('   Matching products to skin profile...')

            console.log(`\n   Products being sent to AI:`)
            availableProducts.slice(0, 3).forEach(p => {
                console.log(`   - ${p.name}: ${p.skinType?.join(', ')} | Concerns: ${p.skinConcerns?.join(', ')}`)
            })

            const recommendations = await getProductRecommendations(
                aiAnalysis.data,
                availableProducts
            )

            console.log('\n   AI Response:', JSON.stringify(recommendations, null, 2))

            if (!recommendations.success) {
                console.error('❌ Product recommendation failed:', recommendations.error)
            } else {
                console.log('✅ Product recommendations generated!')
                console.log(`   Tokens used: ${recommendations.tokensUsed}`)
                console.log(`   Recommended products: ${recommendations.recommendations.length}`)

                console.log('\n🎯 AI Product Recommendations:')
                console.log(JSON.stringify(recommendations.recommendations, null, 2))

                console.log('\nStep 7: Saving recommendations to skin profile...')
                skinProfile.aiRecommendations = recommendations.recommendations.map(rec => ({
                    product: rec.productId,
                    reason: rec.reason,
                    generatedAt: new Date()
                }))
                await skinProfile.save()
                console.log('✅ Recommendations saved to skin profile\n')
            }
        }

        console.log('═══════════════════════════════════════════════')
        console.log('✅ TEST COMPLETED SUCCESSFULLY!')
        console.log('═══════════════════════════════════════════════')
        console.log('\nTest Summary:')
        console.log(`- User ID: ${user._id}`)
        console.log(`- Consultation ID: ${consultation._id}`)
        console.log(`- Consultation Number: ${consultation.consultationNumber}`)
        console.log(`- Skin Profile ID: ${skinProfile._id}`)
        console.log(`- Detected Skin Type: ${aiAnalysis.data.skinType}`)
        console.log(`- Detected Concerns: ${aiAnalysis.data.skinConcerns.join(', ')}`)
        console.log(`- Water Intake: ${aiAnalysis.data.waterIntake}`)
        console.log(`- Stress Level: ${aiAnalysis.data.stressLevel}`)
        console.log(`- Products in Catalog: ${availableProducts.length}`)

        console.log('\n💡 Next Steps:')
        console.log('1. Check the skin profile in database')
        console.log('2. Specialist can now review AI analysis')
        console.log('3. Specialist can update skin data if needed')
        console.log('4. Specialist can create personalized routine')

    } catch (error) {
        console.error('\n❌ Test failed with error:')
        console.error(error)
    } finally {
        await mongoose.disconnect()
        console.log('\n🔌 Disconnected from MongoDB')
        process.exit(0)
    }
}

runTest()
