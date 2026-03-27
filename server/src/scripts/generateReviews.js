import mongoose from 'mongoose'
import config from '../config/config.js'
import userModel from '../models/user.model.js'
import productModel from '../models/product.model.js'
import ReviewModel from '../models/review.model.js'
import { EUserRole } from '../constant/application.js'

// Realistic Indian reviewer names
const NAMES = [
    ['Priya', 'Sharma'], ['Neha', 'Gupta'], ['Anjali', 'Singh'], ['Kavita', 'Patel'],
    ['Sunita', 'Verma'], ['Pooja', 'Mishra'], ['Divya', 'Nair'], ['Sneha', 'Desai'],
    ['Meera', 'Iyer'], ['Ritu', 'Agarwal'], ['Swati', 'Joshi'], ['Deepika', 'Yadav'],
    ['Reshma', 'Khan'], ['Anita', 'Chauhan'], ['Pallavi', 'Dubey'], ['Shweta', 'Tiwari'],
    ['Nisha', 'Rajput'], ['Rekha', 'Bhatia'], ['Geeta', 'Sinha'], ['Seema', 'Chaudhary'],
    ['Rahul', 'Kumar'], ['Amit', 'Shah'], ['Rohit', 'Pillai'], ['Suresh', 'Mehta'],
    ['Vijay', 'Rajan'], ['Sanjay', 'Reddy'], ['Anil', 'Nair'], ['Manoj', 'Pandey'],
    ['Ravi', 'Shankar'], ['Deepak', 'Jain'], ['Nitin', 'Thakur'], ['Ajay', 'Saxena'],
    ['Vikram', 'Srivastava'], ['Naveen', 'Kapoor'], ['Harish', 'Bose'], ['Ramesh', 'Shukla'],
    ['Kiran', 'Malhotra'], ['Anand', 'Trivedi'], ['Sunil', 'Vora'], ['Girish', 'Naik'],
    ['Sonali', 'Patil'], ['Aarti', 'Kulkarni'], ['Manisha', 'More'], ['Varsha', 'Pawar'],
    ['Shreya', 'Banerjee'], ['Tanvi', 'Das'], ['Komal', 'Sen'], ['Nidhi', 'Ghosh'],
    ['Preeti', 'Rao'], ['Bhavna', 'Pillai'], ['Archana', 'Nambiar'], ['Smita', 'Hegde'],
    ['Lata', 'Menon'], ['Uma', 'Krishnan'], ['Usha', 'Suresh'], ['Sujata', 'Murthy'],
    ['Asha', 'Venkat'], ['Vijaya', 'Prasad'], ['Lakshmi', 'Reddy'], ['Sudha', 'Rao'],
    ['Pankaj', 'Tripathi'], ['Vikas', 'Gupta'], ['Gaurav', 'Chandra'], ['Mohit', 'Singh'],
    ['Sachin', 'Rawat'], ['Pranav', 'Mishra'], ['Arjun', 'Bhatt'], ['Siddharth', 'Rana'],
    ['Kunal', 'Mehra'], ['Yash', 'Goyal'], ['Harsh', 'Mittal'], ['Tanmay', 'Bajpai'],
    ['Prashant', 'Tomar'], ['Nikhil', 'Wagle'], ['Vishal', 'Karnik'], ['Akash', 'Deshpande']
]

// Realistic review texts for different ratings
const REVIEWS_5 = [
    'Bahut accha product hai! Maine 2 mahine se use kar rahi hoon aur meri skin ka glow wapis aa gaya hai. Highly recommended!',
    'Amazing product! My skin has completely transformed. The texture is smooth and it absorbs quickly without leaving any residue.',
    'Rabt Naturals ne kuch toh jaadu kiya hai — mere daag dhabbe kam ho gaye aur skin ekdum soft ho gayi hai.',
    'I was skeptical at first but after 6 weeks of use, I can see a clear difference. My oily skin feels balanced now.',
    'Best investment for my skin! Natural ingredients really make a difference. No harsh chemicals, gentle yet effective.',
    'Pehle bhot products use kiye the but koi kaam nahi aaya. Yeh product sach mein best hai. Masoor aur moong wali range is a game changer!',
    'My dermatologist also recommended switching to natural products and this fits perfectly. Love the ingredients list!',
    'Meri teenage daughter ke liye liya tha acne ke liye. 3 hafte mein clearly better ho gayi skin. Thank you Rabt!',
    'Been using this for 3 months. No more dry patches! My skin stays hydrated throughout the day even in AC.',
    'Real ingredients, real results. This is what Indian skincare should look like. Proud to support this brand!',
    'Excellent product with visible results within 2 weeks. My skin looks brighter and more even-toned.',
    'Kitni baar fake natural products se disappoint hua. But Rabt is genuinely different — ingredients sach mein natural hain.',
    'My mom started using this too after seeing my skin improvement. We are both very happy customers now!',
    'Packaging is premium and product quality is even better. The moisturizer keeps my dry skin soft for 12+ hours.',
    'Switched from a luxury brand to Rabt Naturals and honestly no difference in quality — but big difference in price!',
]

const REVIEWS_4 = [
    'Good product, seeing improvements gradually. Packaging could be better but quality is definitely there.',
    'Thoda mehnga hai but worth it in the long run. Natural ingredients are hard to find at this quality.',
    'Nice product! Results are slow but steady. My skin is definitely improving week by week.',
    'Pretty good moisturizer. Little goes a long way. Would have given 5 stars if delivery was faster.',
    'Has been working well for my combination skin. Just wish they had a bigger size option.',
    'Quality is good. Fragrance is mild and pleasant. Works as advertised. Will purchase again.',
    'Effective product but takes time to show results. Be patient and consistent — it does work!',
    'My skin feels cleaner and healthier. The pulse ingredient concept is innovative and seems to work.',
    'Acha product hai. Thodi smell aati hai initially but skin results are satisfying.',
    'Good for sensitive skin types. No irritation, no breakouts. Gentle and effective.',
]

const REVIEWS_3 = [
    'Average product. Expected more from the claims made. Not bad but not exceptional either.',
    'Decent moisturizer. Works okay for my skin type but didn\'t see the dramatic results I hoped for.',
    'It is fine. Nothing special but nothing bad either. Might continue using it.',
    'Thoda better results expect kiye the. But is okay for the price. Natural ingredients are a plus.',
    'Mixed feelings. Some days my skin feels great, other days not so much. Inconsistent results.',
]

const REVIEWS_2 = [
    'Didn\'t work well for my skin type. Felt heavy and pore-clogging for my oily skin.',
    'Expected better results for the price. Might work for others but not for me.',
    'The product itself is okay but the quantity is less for the price charged.',
]

const REVIEWS_1 = [
    'Broke out after using this. Not suitable for very sensitive skin. Had to stop using.',
    'Didn\'t see any results even after a full month of consistent use. Disappointing.',
]

const ALL_REVIEWS = { 5: REVIEWS_5, 4: REVIEWS_4, 3: REVIEWS_3, 2: REVIEWS_2, 1: REVIEWS_1 }

// Rating distribution: 5★:45%, 4★:30%, 3★:15%, 2★:7%, 1★:3%
function getRandomRating() {
    const rand = Math.random() * 100
    if (rand < 45) return 5
    if (rand < 75) return 4
    if (rand < 90) return 3
    if (rand < 97) return 2
    return 1
}

function randomDate() {
    const now = Date.now()
    const twoYearsAgo = now - 2 * 365 * 24 * 60 * 60 * 1000
    return new Date(twoYearsAgo + Math.random() * (now - twoYearsAgo))
}

function randomPhone() {
    const prefixes = ['7', '8', '9']
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)]
    return '+91' + prefix + Math.floor(100000000 + Math.random() * 900000000).toString()
}

const generateReviews = async () => {
    try {
        await mongoose.connect(config.database.url)
        console.log('✅ Connected to MongoDB')

        const products = await productModel.find({ status: 'active' })
        console.log(`📦 Found ${products.length} products`)

        let totalCreated = 0
        const usedPhones = new Set()

        for (const product of products) {
            const existingCount = await ReviewModel.countDocuments({ productId: product._id })
            if (existingCount >= 50) {
                console.log(`⏭️  Skipping ${product.name} (already has ${existingCount} reviews)`)
                continue
            }

            const targetCount = 100 + Math.floor(Math.random() * 101) // 100-200 reviews
            const toCreate = targetCount - existingCount
            console.log(`\n📝 Generating ${toCreate} reviews for: ${product.name}`)

            // Create fake users for this batch
            const reviewsToInsert = []

            for (let i = 0; i < toCreate; i++) {
                const [firstName, lastName] = NAMES[Math.floor(Math.random() * NAMES.length)]

                // Get or create a fake user
                let phone = randomPhone()
                while (usedPhones.has(phone)) phone = randomPhone()
                usedPhones.add(phone)

                let user
                try {
                    user = await userModel.create({
                        phoneNumber: phone,
                        firstName,
                        lastName,
                        role: EUserRole.USER,
                        isPhoneVerified: true,
                        isActive: true
                    })
                } catch {
                    // If phone exists, fetch or skip
                    user = await userModel.findOne({ phoneNumber: phone })
                    if (!user) continue
                }

                const rating = getRandomRating()
                const reviewTexts = ALL_REVIEWS[rating]
                const reviewText = reviewTexts[Math.floor(Math.random() * reviewTexts.length)]
                const createdAt = randomDate()

                reviewsToInsert.push({
                    productId: product._id,
                    user: user._id,
                    review: reviewText,
                    rating,
                    createdAt,
                    updatedAt: createdAt
                })
            }

            if (reviewsToInsert.length > 0) {
                await ReviewModel.insertMany(reviewsToInsert)
                totalCreated += reviewsToInsert.length
                console.log(`   ✅ Created ${reviewsToInsert.length} reviews`)
            }
        }

        console.log(`\n🎉 Done! Total reviews created: ${totalCreated}`)
        await mongoose.disconnect()
        process.exit(0)
    } catch (err) {
        console.error('❌ Error:', err.message)
        await mongoose.disconnect()
        process.exit(1)
    }
}

generateReviews()
