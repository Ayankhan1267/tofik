'use client'

import { useState } from 'react'

import IntroductionStep from '@/components/skinAnalysis/IntroductionStep'
import BasicDetailsStep from '@/components/skinAnalysis/BasicDetailsStep'
import ScheduleStep from '@/components/skinAnalysis/ScheduleStep'
import SuccessStep from '@/components/skinAnalysis/SuccessStep'

const SkinAnalysisPage = () => {
    const [currentStep, setCurrentStep] = useState(1)
    const [formData, setFormData] = useState({
        // Step 2 - Basic Details
        firstName: '',
        lastName: '',
        age: '',
        address: '',
        description: '',

        // Step 3 - Schedule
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
                return <IntroductionStep onNext={handleNext} />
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
                    <ScheduleStep
                        onNext={handleNext}
                        onBack={handleBack}
                        formData={formData}
                    />
                )
            case 4:
                return <SuccessStep />
            default:
                return <IntroductionStep onNext={handleNext} />
        }
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}

            {/* Content */}
            <div className="flex-1 mt-12">{renderStep()}</div>
        </div>
    )
}

export default SkinAnalysisPage
