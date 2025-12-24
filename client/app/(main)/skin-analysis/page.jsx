'use client'

import { useState } from 'react'
import AuthGuard from '@/components/auth/AuthGuard'
import IntroductionStep from '@/components/skinAnalysis/IntroductionStep'
import BasicDetailsStep from '@/components/skinAnalysis/BasicDetailsStep'
import ImageStep from '@/components/skinAnalysis/ImageStep'
import ScheduleStep from '@/components/skinAnalysis/ScheduleStep'
import SuccessStep from '@/components/skinAnalysis/SuccessStep'

const SkinAnalysisPage = () => {
    const [currentStep, setCurrentStep] = useState(1)
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        age: '',
        address: {
            street: '',
            city: '',
            state: '',
            pincode: ''
        },
        description: '',
        images: [],
        selectedDate: null,
        selectedTime: null
    })

    const handleNext = (stepData) => {
        if (stepData) {
            setFormData((prev) => ({ ...prev, ...stepData }))
        }
        setCurrentStep((prev) => prev + 1)
    }

    const handleBack = () => {
        setCurrentStep((prev) => prev - 1)
    }

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return <IntroductionStep  onNext={handleNext} />
            case 2:
                return (
                    <BasicDetailsStep
                        onNext={handleNext}
                        onBack={handleBack}
                        formData={formData}
                    />
                )
            case 3:
                return (
                    <ImageStep
                        onNext={handleNext}
                        onBack={handleBack}
                        formData={formData}
                    />
                )
            case 4:
                return (
                    <ScheduleStep
                        onNext={handleNext}
                        onBack={handleBack}
                        formData={formData}
                    />
                )
            case 5:
                return <SuccessStep />
            default:
                return <IntroductionStep onNext={handleNext} />
        }
    }

    const pageContent = (
        <div className="min-h-screen bg-white">
            <div className="flex-1 mt-12">{renderStep()}</div>
        </div>
    )

    if (currentStep > 1) {
        return <AuthGuard>{pageContent}</AuthGuard>
    }

    return pageContent
}

export default SkinAnalysisPage
