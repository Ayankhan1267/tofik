import responseMessage from '../../constant/responseMessage.js'
import httpError from '../../util/httpError.js'
import httpResponse from '../../util/httpResponse.js'
import consultationModel from '../../models/consultation.model.js'
import skinProfileModel from '../../models/skinProfile.model.js'
import consultationSettingsModel from '../../models/consultationSettings.model.js'
import productModel from '../../models/product.model.js'
import { analyzeSkinFromImages, getProductRecommendations } from '../../service/openAi.js'
import specialistModel from '../../models/specialist.model.js'
import sessionModel from '../../models/session.model.js'
import { randomBytes } from 'crypto'
import config from '../../config/config.js'
import { EConsultationStatus } from '../../constant/application.js'

export default {
    self: (req, res, next) => {
        try {
            httpResponse(req, res, 200, responseMessage.SUCCESS, { service: 'Consultation Service' })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    createConsultation: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { fullName, lastName, age, address, description, scheduledDate, scheduledTime, images } = req.body

            const existingConsultation = await consultationModel.findOne({
                user: userId,
                status: { $in: ['pending', 'accepted'] }
            })

            if (existingConsultation) {
                return httpError(
                    next,
                    new Error(responseMessage.customMessage('You already have an active consultation. Please cancel it first or wait until it is completed.')),
                    req,
                    400
                )
            }

            const settings = await consultationSettingsModel.findOne().sort({ createdAt: -1 })
            const sessionPrice = settings?.sessionPrice || 0

            const consultation = await consultationModel.create({
                user: userId,
                fullName,
                lastName,
                age,
                address,
                description,
                scheduledDate,
                scheduledTime,
                images,
                payment: {
                    amount: sessionPrice,
                    status: 'success'
                }
            })

            const runAIAnalysis = async () => {
                try {
                    console.log(`[AI] Starting analysis for consultation ${consultation.consultationNumber}`)

                    const aiAnalysis = await analyzeSkinFromImages({
                        description: consultation.description,
                        imageUrls: consultation.images?.map(img => img.url) || [],
                        userInfo: {
                            age: consultation.age,
                            concerns: 'As described by customer'
                        }
                    })

                    if (!aiAnalysis.success) {
                        console.error(`[AI] Analysis failed for ${consultation.consultationNumber}:`, aiAnalysis.error)
                        return
                    }

                    console.log(`[AI] Analysis completed for ${consultation.consultationNumber}. Tokens: ${aiAnalysis.tokensUsed}`)

                    let skinProfile = await skinProfileModel.findOne({ user: userId })

                    if (skinProfile) {
                        skinProfile.consultation = consultation._id
                        skinProfile.aiExtractedData = {
                            ...aiAnalysis.data,
                            extractedAt: new Date()
                        }
                        await skinProfile.save()
                        console.log(`[AI] Updated existing skin profile for user ${userId}`)
                    } else {
                        skinProfile = await skinProfileModel.create({
                            user: userId,
                            consultation: consultation._id,
                            aiExtractedData: {
                                ...aiAnalysis.data,
                                extractedAt: new Date()
                            }
                        })
                        console.log(`[AI] Created new skin profile for user ${userId}`)
                    }

                    const availableProducts = await productModel.find({
                        status: 'active',
                        'variants.0': { $exists: true }
                    }).select('name category skinType skinConcerns keyBenefits ingredients')

                    if (availableProducts.length > 0) {
                        console.log(`[AI] Found ${availableProducts.length} products, generating recommendations...`)

                        const recommendations = await getProductRecommendations(
                            aiAnalysis.data,
                            availableProducts
                        )

                        if (recommendations.success && recommendations.recommendations.length > 0) {
                            skinProfile.aiRecommendations = recommendations.recommendations.map(rec => ({
                                product: rec.productId,
                                reason: rec.reason,
                                generatedAt: new Date()
                            }))
                            await skinProfile.save()
                            console.log(`[AI] Saved ${recommendations.recommendations.length} product recommendations. Tokens: ${recommendations.tokensUsed}`)
                        } else {
                            console.log(`[AI] No recommendations generated`)
                        }
                    } else {
                        console.log(`[AI] No active products available for recommendations`)
                    }

                    console.log(`[AI] Complete processing for consultation ${consultation.consultationNumber}`)
                } catch (error) {
                    console.error(`[AI] Background processing error for ${consultation.consultationNumber}:`, error)
                }
            }

            runAIAnalysis().catch(err => console.error('[AI] Async error:', err))

            httpResponse(req, res, 201, responseMessage.CREATED, consultation)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getUserConsultations: async (req, res, next) => {
        try {
            const userId = req.authenticatedUser._id
            const { page = 1, limit = 10, status } = req.query

            const filter = { user: userId }
            if (status) {
                filter.status = status
            }

            const consultations = await consultationModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .populate('assignedSpecialist', 'name profilePhoto')

            const total = await consultationModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                consultations,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getConsultationById: async (req, res, next) => {
        try {
            const { id } = req.params
            const userId = req.authenticatedUser._id

            const consultation = await consultationModel
                .findOne({ _id: id, user: userId })
                .populate('assignedSpecialist', 'name profilePhoto email phoneNumber')

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            const skinProfile = await skinProfileModel.findOne({ consultation: id }).populate('aiRecommendations.product', 'name slug images')

            httpResponse(req, res, 200, responseMessage.SUCCESS, { consultation, skinProfile })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    cancelConsultation: async (req, res, next) => {
        try {
            const { id } = req.params
            const userId = req.authenticatedUser._id
            const { reason } = req.body

            const consultation = await consultationModel.findOne({ _id: id, user: userId })

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            if (consultation.status !== 'pending' && consultation.status !== 'accepted') {
                return httpError(next, new Error(responseMessage.customMessage('Cannot cancel consultation in current status')), req, 400)
            }

            consultation.cancelConsultation(reason)
            await consultation.save()

            httpResponse(req, res, 200, responseMessage.SUCCESS, consultation)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAllConsultations: async (req, res, next) => {
        try {
            const { page = 1, limit = 10, status, search } = req.query

            const filter = {}
            if (status) {
                filter.status = status
            }
            if (search) {
                filter.$or = [
                    { fullName: { $regex: search, $options: 'i' } },
                    { lastName: { $regex: search, $options: 'i' } },
                    { consultationNumber: { $regex: search, $options: 'i' } }
                ]
            }

            const consultations = await consultationModel
                .find(filter)
                .limit(parseInt(limit))
                .skip((parseInt(page) - 1) * parseInt(limit))
                .sort({ createdAt: -1 })
                .populate('user', 'firstName lastName email phoneNumber')
                .populate('assignedSpecialist', 'name profilePhoto')

            const consultationIds = consultations.map(c => c._id)
            const skinProfiles = await skinProfileModel
                .find({ consultation: { $in: consultationIds } })
                .populate('aiRecommendations.product', 'name slug images basePrice category')
                .lean()

            const skinProfileMap = {}
            skinProfiles.forEach(profile => {
                skinProfileMap[profile.consultation.toString()] = profile
            })

            const consultationsWithProfiles = consultations.map(consultation => ({
                ...consultation.toObject(),
                skinProfile: skinProfileMap[consultation._id.toString()] || null
            }))

            const total = await consultationModel.countDocuments(filter)

            httpResponse(req, res, 200, responseMessage.SUCCESS, {
                consultations: consultationsWithProfiles,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / parseInt(limit))
                }
            })
        } catch (err) {
            httpError(next, err, req, 500)
        }
    },

    getAdminConsultationById: async (req, res, next) => {
        try {
            const { id } = req.params;

            const consultation = await consultationModel
                .findById(id)
                .populate('user', 'firstName lastName email phoneNumber profilePhoto')
                .populate('assignedSpecialist', 'name profilePhoto email phoneNumber');

            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404);
            }

            const skinProfile = await skinProfileModel.findOne({ consultation: id })
                .populate('aiRecommendations.product', 'name slug images basePrice category')
                .populate({
                    path: 'skinRoutine.morning.recommendedProduct',
                    select: 'name slug images basePrice category'
                })
                .populate({
                    path: 'skinRoutine.evening.recommendedProduct',
                    select: 'name slug images basePrice category'
                })
                .populate({
                    path: 'skinRoutine.night.recommendedProduct',
                    select: 'name slug images basePrice category'
                });

            httpResponse(req, res, 200, responseMessage.SUCCESS, { consultation, skinProfile });
        } catch (err) {
            httpError(next, err, req, 500);
        }
    },

    transferConsultation: async (req, res, next) => {
        try {
            const { id } = req.params
            const { specialistId } = req.body

            const consultation = await consultationModel.findById(id)
            if (!consultation) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Consultation')), req, 404)
            }

            const newSpecialist = await specialistModel.findById(specialistId)
            if (!newSpecialist || !newSpecialist.isActive) {
                return httpError(next, new Error(responseMessage.ERROR.NOT_FOUND('Active Specialist')), req, 404)
            }

            const oldSpecialistId = consultation.assignedSpecialist

            // If it's already assigned to the same specialist, do nothing
            if (oldSpecialistId && oldSpecialistId.toString() === specialistId) {
                return httpResponse(req, res, 200, responseMessage.SUCCESS, consultation)
            }

            if (consultation.status === EConsultationStatus.PENDING) {
                // Scenario A: Consultation is PENDING (Initial Assignment)
                consultation.acceptBySpecialist(newSpecialist._id)
                await consultation.save()

                newSpecialist.incrementPatients()
                await newSpecialist.save()

                const sessionToken = randomBytes(32).toString('hex')
                const sessionUrl = `${config.client.url}/video-session/${consultation.user}/${sessionToken}`

                const sessionData = {
                    consultation: consultation._id,
                    user: consultation.user,
                    specialist: newSpecialist._id,
                    sessionToken,
                    sessionUrl,
                    scheduledStartTime: new Date(consultation.scheduledDate).setHours(
                        parseInt(consultation.scheduledTime.split(':')[0]),
                        parseInt(consultation.scheduledTime.split(':')[1])
                    ),
                    sessionAmount: consultation.payment?.amount || 0
                }

                if (consultation.payment?.status === 'success' && consultation.payment?.amount > 0) {
                    sessionData.paymentReceived = true
                    sessionData.paymentReceivedAt = consultation.payment.paidAt || new Date()
                    sessionData.paymentMethod = consultation.payment.method === 'razorpay' ? 'razorpay' : 'other'
                    sessionData.paymentNotes = 'Online payment received via Razorpay'
                }

                const session = await sessionModel.create(sessionData)

                if (session.paymentReceived && newSpecialist.commissionPercentage) {
                    session.calculateEarnings(newSpecialist.commissionPercentage)
                    await session.save()
                }
            } else if (consultation.status === EConsultationStatus.ACCEPTED) {
                // Scenario B: Consultation is ACCEPTED (Reassignment)
                consultation.assignedSpecialist = newSpecialist._id
                await consultation.save()

                // Update Session
                const session = await sessionModel.findOne({ consultation: id })
                if (session) {
                    session.specialist = newSpecialist._id
                    if (session.paymentReceived && newSpecialist.commissionPercentage) {
                        session.calculateEarnings(newSpecialist.commissionPercentage)
                    }
                    await session.save()
                }

                // Update Stats
                if (oldSpecialistId) {
                    const oldSpecialist = await specialistModel.findById(oldSpecialistId)
                    if (oldSpecialist) {
                        oldSpecialist.decrementPatients()
                        await oldSpecialist.save()
                    }
                }
                newSpecialist.incrementPatients()
                await newSpecialist.save()
            } else {
                return httpError(next, new Error(responseMessage.customMessage(`Cannot transfer consultation in current status: ${consultation.status}`)), req, 400)
            }

            httpResponse(req, res, 200, responseMessage.SUCCESS, consultation)
        } catch (err) {
            httpError(next, err, req, 500)
        }
    }
}
