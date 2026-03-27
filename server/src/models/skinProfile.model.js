import mongoose from 'mongoose'
import { ESkinType, ESkinConcerns, EStressLevel, EIntakeLevel } from '../constant/application.js'

const routineStepSchema = new mongoose.Schema({
    step: {
        type: Number,
        required: true
    },
    productType: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    recommendedProduct: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
    }
}, { _id: false })

const skinRoutineSchema = new mongoose.Schema({
    morning: [routineStepSchema],
    evening: [routineStepSchema],
    night: [routineStepSchema]
}, { _id: false })

const skinProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    consultation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Consultation'
    },
    aiExtractedData: {
        skinType: {
            type: String,
            enum: Object.values(ESkinType)
        },
        skinConcerns: [{
            type: String,
            enum: Object.values(ESkinConcerns)
        }],
        currentSkincare: {
            type: String,
            trim: true
        },
        allergies: {
            type: String,
            trim: true
        },
        skinGoals: {
            type: String,
            trim: true
        },
        diet: {
            type: String,
            trim: true
        },
        waterIntake: {
            type: String,
            trim: true
        },
        stressLevel: {
            type: String,
            enum: Object.values(EStressLevel)
        },
        junkIntake: {
            type: String,
            enum: Object.values(EIntakeLevel)
        },
        sugarIntake: {
            type: String,
            enum: Object.values(EIntakeLevel)
        },
        extractedAt: {
            type: Date,
            default: Date.now
        }
    },
    specialistUpdatedData: {
        skinType: {
            type: String,
            enum: Object.values(ESkinType)
        },
        skinConcerns: [{
            type: String,
            enum: Object.values(ESkinConcerns)
        }],
        currentSkincare: {
            type: String,
            trim: true
        },
        allergies: {
            type: String,
            trim: true
        },
        skinGoals: {
            type: String,
            trim: true
        },
        diet: {
            type: String,
            trim: true
        },
        waterIntake: {
            type: String,
            trim: true
        },
        stressLevel: {
            type: String,
            enum: Object.values(EStressLevel)
        },
        junkIntake: {
            type: String,
            enum: Object.values(EIntakeLevel)
        },
        sugarIntake: {
            type: String,
            enum: Object.values(EIntakeLevel)
        },
        customFields: [{
            key: {
                type: String,
                required: true,
                trim: true
            },
            value: {
                type: String,
                required: true,
                trim: true
            }
        }],
        updatedAt: {
            type: Date
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Specialist'
        }
    },
    skinRoutine: skinRoutineSchema,
    aiRecommendations: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product'
        },
        reason: {
            type: String,
            trim: true
        },
        generatedAt: {
            type: Date,
            default: Date.now
        }
    }],
    userQuizData: {
        skinType: String,
        concerns: [String],
        sensitivityLevel: Number,
        routineLevel: String,
        diet: String,
        waterIntake: String,
        stressLevel: String,
        sleepHours: String,
        sunExposure: String,
        pollutionLevel: String,
        name: String,
        age: Number,
        gender: String,
        answeredAt: { type: Date, default: Date.now }
    },
    cameraAnalysis: {
        poreSize: { score: Number, label: String, note: String },
        acneSeverity: { score: Number, label: String, note: String },
        pigmentationDepth: { score: Number, label: String, note: String },
        oilZones: { zones: [String], label: String, note: String },
        hydrationEstimate: { percentage: Number, label: String, note: String },
        wrinkleDetection: { score: Number, label: String, note: String },
        textureScore: { score: Number, label: String, note: String },
        rednessLevel: { score: Number, label: String, note: String },
        darkCircleIntensity: { score: Number, label: String, note: String },
        uvDamage: { score: Number, label: String, note: String },
        bacterialRisk: { score: Number, label: String, note: String },
        barrierHealth: { score: Number, label: String, note: String },
        elasticityScore: { score: Number, label: String, note: String },
        toneUniformity: { score: Number, label: String, note: String },
        deadSkinBuildup: { score: Number, label: String, note: String },
        productCompatibility: { level: String, note: String },
        recoveryRate: { level: String, note: String },
        seasonalImpact: { impact: String, note: String },
        ageMismatch: { reportedAge: Number, estimatedSkinAge: Number, note: String },
        overallSkinIndex: { score: Number, grade: String, summary: String },
        analysedAt: { type: Date, default: Date.now }
    },
    cameraImages: {
        front: String,
        right: String,
        left: String,
        forehead: String,
        nose: String
    },
    analysisStatus: {
        type: String,
        enum: ['pending', 'ai_analyzed', 'specialist_reviewed'],
        default: 'pending'
    },
    previousAnalysis: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})

skinProfileSchema.index({ consultation: 1 })

skinProfileSchema.virtual('currentSkinData').get(function() {
    if (this.specialistUpdatedData && this.specialistUpdatedData.updatedAt) {
        return this.specialistUpdatedData
    }
    return this.aiExtractedData
})

skinProfileSchema.methods.updateBySpecialist = function(data, specialistId) {
    this.specialistUpdatedData = {
        ...data,
        updatedAt: new Date(),
        updatedBy: specialistId
    }
}

skinProfileSchema.methods.updateSkinRoutine = function(routine) {
    this.skinRoutine = routine
}

skinProfileSchema.methods.addAIRecommendations = function(recommendations) {
    this.aiRecommendations = recommendations
}

export default mongoose.model('SkinProfile', skinProfileSchema)
