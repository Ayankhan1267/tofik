import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import skinProfileModel from '../../models/skinProfile.model.js'
import consultationModel from '../../models/consultation.model.js'
import sessionModel from '../../models/session.model.js'
import productModel from '../../models/product.model.js'
import userModel from '../../models/user.model.js'
import { analyzeCamera32Points, analyzeSkinFromImages, getProductRecommendations } from '../../service/openAi.js'
import config from '../../config/config.js'
import { randomBytes } from 'crypto'

const INSTANT_PRICE = 29   // ₹29 discounted (original ₹299)
const SCHEDULE_PRICE = 19  // ₹19 discounted (original ₹199)
const INSTANT_ORIGINAL = 299
const SCHEDULE_ORIGINAL = 199

// Business hours: 10 AM – 7 PM IST
const isInstantAvailable = () => {
    const now = new Date()
    const istOffset = 5.5 * 60 * 60 * 1000
    const ist = new Date(now.getTime() + istOffset)
    const h = ist.getUTCHours()
    const m = ist.getUTCMinutes()
    const totalMins = h * 60 + m
    return totalMins >= 600 && totalMins < 1140  // 10:00 to 19:00
}

export default {
    // POST /v1/skin-analysis
    // Submit quiz + camera images → run AI → save skin profile
    submitAnalysis: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { name, age, gender, quizAnswers, images } = req.body

            if (!quizAnswers || !images) {
                return httpError(next, new Error('Quiz answers and camera images are required'), req, 400)
            }

            const imageBase64s = [
                images.front,
                images.right,
                images.left,
                images.forehead,
                images.nose
            ].filter(Boolean)

            // Run 32-point AI camera analysis
            const cameraResult = await analyzeCamera32Points({
                quizAnswers,
                imageBase64s,
                age: age || quizAnswers.age,
                gender: gender || quizAnswers.gender
            })

            // Also run legacy text-based analysis for aiExtractedData compatibility
            const description = `Patient self-report: Skin type: ${quizAnswers.skinType}. Concerns: ${(quizAnswers.concerns || []).join(', ')}. Diet: ${quizAnswers.diet}. Water intake: ${quizAnswers.waterIntake}. Stress: ${quizAnswers.stressLevel}. Sun exposure: ${quizAnswers.sunExposure}.`
            const legacyResult = await analyzeSkinFromImages({
                description,
                imageUrls: [],
                userInfo: { age, concerns: (quizAnswers.concerns || []).join(', ') }
            })

            // Update user name if provided and not set yet
            if (name) {
                const nameParts = name.trim().split(' ')
                await userModel.findByIdAndUpdate(userId, {
                    $set: {
                        firstName: nameParts[0] || name,
                        ...(nameParts.length > 1 ? { lastName: nameParts.slice(1).join(' ') } : {})
                    }
                }, { new: false })
            }

            // Build new profile data
            const profileData = {
                user: userId,
                aiExtractedData: legacyResult.success ? { ...legacyResult.data, extractedAt: new Date() } : undefined,
                userQuizData: {
                    ...quizAnswers,
                    name,
                    age,
                    gender,
                    answeredAt: new Date()
                },
                cameraAnalysis: cameraResult.success ? { ...cameraResult.data, analysedAt: new Date() } : undefined,
                cameraImages: {
                    front: images.front || null,  // store actual for profile display
                    right: images.right ? '[captured]' : null,
                    left: images.left ? '[captured]' : null,
                    forehead: images.forehead ? '[captured]' : null,
                    nose: images.nose ? '[captured]' : null
                },
                analysisStatus: 'ai_analyzed'
            }

            let skinProfile = await skinProfileModel.findOne({ user: userId })
            if (skinProfile) {
                // Save snapshot of current analysis before overwriting
                if (skinProfile.cameraAnalysis?.overallSkinIndex) {
                    profileData.previousAnalysis = {
                        overallScore: skinProfile.cameraAnalysis.overallSkinIndex.score,
                        grade: skinProfile.cameraAnalysis.overallSkinIndex.grade,
                        summary: skinProfile.cameraAnalysis.overallSkinIndex.summary,
                        cameraAnalysis: skinProfile.cameraAnalysis.toObject ? skinProfile.cameraAnalysis.toObject() : skinProfile.cameraAnalysis,
                        userQuizData: skinProfile.userQuizData?.toObject ? skinProfile.userQuizData.toObject() : skinProfile.userQuizData,
                        analysedAt: skinProfile.cameraAnalysis.analysedAt || skinProfile.updatedAt
                    }
                }
                Object.assign(skinProfile, profileData)
                await skinProfile.save()
            } else {
                skinProfile = await skinProfileModel.create(profileData)
            }

            // Generate product recommendations in background
            const runRecommendations = async () => {
                try {
                    const products = await productModel.find({ status: 'active', 'variants.0': { $exists: true } })
                        .select('name category skinType skinConcerns keyBenefits ingredients')
                    // Use legacyResult.data even if success=false — fallback data has skinType/skinConcerns
                    if (products.length > 0 && legacyResult.data) {
                        const recs = await getProductRecommendations(legacyResult.data, products)
                        if (recs.success && recs.recommendations.length > 0) {
                            skinProfile.aiRecommendations = recs.recommendations.map(r => ({
                                product: r.productId,
                                reason: r.reason,
                                generatedAt: new Date()
                            }))
                            await skinProfile.save()
                        }
                    }
                } catch (e) {
                    console.error('[SkinAnalysis] Recommendations error:', e)
                }
            }
            runRecommendations().catch(console.error)

            const summary = {
                skinType: legacyResult.data?.skinType || quizAnswers.skinType || 'combination',
                topConcerns: legacyResult.data?.skinConcerns?.slice(0, 3) || quizAnswers.concerns?.slice(0, 3) || [],
                overallScore: cameraResult.data?.overallSkinIndex?.score || 65,
                grade: cameraResult.data?.overallSkinIndex?.grade || 'B',
                skinAge: cameraResult.data?.ageMismatch?.estimatedSkinAge || age
            }

            httpResponse(req, res, 201, 'Analysis complete', {
                skinProfileId: skinProfile._id,
                summary
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // GET /v1/skin-analysis
    // Get user's skin analysis summary
    getSkinAnalysis: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const skinProfile = await skinProfileModel.findOne({ user: userId })
                .populate('aiRecommendations.product', 'name images variants slug')

            if (!skinProfile) {
                return httpError(next, new Error('No skin analysis found. Please complete the quiz first.'), req, 400)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                skinProfile,
                instantAvailable: isInstantAvailable(),
                pricing: {
                    instant: { discounted: INSTANT_PRICE, original: INSTANT_ORIGINAL },
                    schedule: { discounted: SCHEDULE_PRICE, original: SCHEDULE_ORIGINAL }
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // POST /v1/skin-analysis/consultation-order
    // Create Razorpay order for consultation booking
    createConsultationOrder: async (req, res, next) => {
        try {
            const { type } = req.body
            if (!['instant', 'scheduled'].includes(type)) {
                return httpError(next, new Error('type must be instant or scheduled'), req, 400)
            }
            if (type === 'instant' && !isInstantAvailable()) {
                return httpError(next, new Error('Instant consultations are available only 10 AM – 7 PM IST'), req, 400)
            }

            const amount = type === 'instant' ? INSTANT_PRICE : SCHEDULE_PRICE
            const { RazorpayService } = await import('../../service/razorpay.js')
            const rzp = new RazorpayService(config.payment.razorpay_key_id, config.payment.razorpay_key_secret)
            const result = await rzp.createOrder({
                amount,
                currency: 'INR',
                receipt: `consult_${type}_${Date.now()}`,
                notes: { type, userId: req.authenticatedUser._id.toString() }
            })

            if (!result.success) {
                return httpError(next, new Error('Failed to create payment order'), req, 500)
            }

            httpResponse(req, res, 200, 'Order created', {
                orderId: result.order.id,
                amount: result.order.amount,
                currency: 'INR',
                type,
                discountedPrice: amount,
                originalPrice: type === 'instant' ? INSTANT_ORIGINAL : SCHEDULE_ORIGINAL
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // POST /v1/skin-analysis/verify-booking
    // Verify payment + create consultation
    verifyBookingPayment: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const {
                razorpayPaymentId,
                razorpayOrderId,
                razorpaySignature,
                type,
                scheduledDate,
                scheduledTime,
                name,
                age,
                gender
            } = req.body

            // Verify signature
            const { RazorpayService } = await import('../../service/razorpay.js')
            const rzp = new RazorpayService(config.payment.razorpay_key_id, config.payment.razorpay_key_secret)
            const verification = rzp.verifyPaymentSignature({
                razorpayOrderId,
                razorpayPaymentId,
                razorpaySignature
            })

            if (!verification.valid) {
                return httpError(next, new Error('Invalid payment signature'), req, 400)
            }

            const amount = type === 'instant' ? INSTANT_PRICE : SCHEDULE_PRICE
            const user = req.authenticatedUser

            // Determine schedule
            let date = scheduledDate ? new Date(scheduledDate) : new Date()
            let time = scheduledTime || '10:00 AM'

            if (type === 'instant') {
                date = new Date()
                const h = date.getHours()
                const m = date.getMinutes()
                time = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
            }

            const skinProfile = await skinProfileModel.findOne({ user: userId })
            const quizData = skinProfile?.userQuizData

            const consultation = await consultationModel.create({
                user: userId,
                fullName: name || user.firstName || quizData?.name || 'Customer',
                lastName: user.lastName || '',
                age: age || quizData?.age || 25,
                type,
                scheduledDate: date,
                scheduledTime: time,
                description: `AI Skin Analysis consultation. Skin type: ${quizData?.skinType || 'N/A'}. Concerns: ${(quizData?.concerns || []).join(', ')}`,
                payment: {
                    amount,
                    currency: 'INR',
                    method: 'razorpay',
                    status: 'success',
                    razorpay: { orderId: razorpayOrderId, paymentId: razorpayPaymentId, signature: razorpaySignature },
                    paidAt: new Date()
                }
            })

            // Link consultation to skin profile
            if (skinProfile) {
                skinProfile.consultation = consultation._id
                await skinProfile.save()
            }

            httpResponse(req, res, 201, 'Consultation booked successfully', {
                consultation,
                type,
                message: type === 'instant'
                    ? 'Your instant consultation is ready. A specialist will join shortly.'
                    : `Your consultation is scheduled for ${date.toDateString()} at ${time}.`
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // GET /v1/skin-analysis/slots
    // Get available consultation slots for scheduling
    getAvailableSlots: async (req, res, next) => {
        try {
            const now = new Date()
            const slots = []

            for (let d = 1; d <= 7; d++) {
                const date = new Date(now)
                date.setDate(now.getDate() + d)
                const dateStr = date.toISOString().split('T')[0]
                const dayName = date.toLocaleDateString('en-IN', { weekday: 'short' })
                const dateLabel = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

                // 20-min intervals: 10:00 to 18:40
                const times = []
                for (let h = 10; h <= 18; h++) {
                    for (const m of [0, 20, 40]) {
                        if (h === 18 && m > 40) break
                        const suffix = h >= 12 ? 'PM' : 'AM'
                        const displayH = h > 12 ? h - 12 : h
                        times.push(`${displayH}:${m === 0 ? '00' : m} ${suffix}`)
                    }
                }

                // Check existing bookings for that date
                const bookedTimes = await consultationModel.find({
                    scheduledDate: {
                        $gte: new Date(dateStr + 'T00:00:00Z'),
                        $lte: new Date(dateStr + 'T23:59:59Z')
                    },
                    status: { $in: ['pending', 'accepted'] }
                }).select('scheduledTime')

                const bookedSet = new Set(bookedTimes.map(c => c.scheduledTime))
                const available = times.filter(t => !bookedSet.has(t))

                slots.push({ date: dateStr, dayName, dateLabel, times: available })
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, { slots, instantAvailable: isInstantAvailable() })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    // GET /v1/skin-analysis/waiting?consultationId=X
    // Customer polls this while in waiting room — returns session info once specialist accepts
    waitingStatus: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { consultationId } = req.query

            if (!consultationId) {
                return httpError(next, new Error('consultationId is required'), req, 400)
            }

            const consultation = await consultationModel.findOne({ _id: consultationId, user: userId })
            if (!consultation) {
                return httpError(next, new Error('Consultation not found'), req, 404)
            }

            const session = await sessionModel.findOne({ consultation: consultationId })

            if (!session) {
                return httpResponse(req, res, 200, 'Waiting', {
                    ready: false,
                    status: consultation.status,
                    type: consultation.type
                })
            }

            return httpResponse(req, res, 200, 'Session ready', {
                ready: true,
                sessionToken: session.sessionToken,
                sessionUrl: session.sessionUrl,
                status: consultation.status
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
