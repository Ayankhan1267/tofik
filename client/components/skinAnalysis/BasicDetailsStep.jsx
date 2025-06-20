'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft } from 'lucide-react'

const BasicDetailsStep = ({ onNext, onBack, formData }) => {
    const [data, setData] = useState({
        firstName: formData.firstName || '',
        lastName: formData.lastName || '',
        age: formData.age || '',
        address: formData.address || '',
        description: formData.description || ''
    })

    const [errors, setErrors] = useState({})

    const handleChange = (field, value) => {
        setData((prev) => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: '' }))
        }
    }

    const validateForm = () => {
        const newErrors = {}

        if (!data.firstName.trim()) {
            newErrors.firstName = 'First name is required'
        }

        if (!data.lastName.trim()) {
            newErrors.lastName = 'Last name is required'
        }

        if (!data.age.trim()) {
            newErrors.age = 'Age is required'
        } else if (!/^\d+$/.test(data.age.trim()) || parseInt(data.age) < 1 || parseInt(data.age) > 120) {
            newErrors.age = 'Please enter a valid age'
        }

        if (!data.address.trim()) {
            newErrors.address = 'Address is required'
        }

        if (!data.description.trim()) {
            newErrors.description = 'Description is required'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleNext = () => {
        if (validateForm()) {
            onNext(data)
        }
    }

    return (
        <div className="min-h-full bg-white px-6 py-8">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-4xl font-semibold  mb-6">Basic Details</h1>

                <div className="space-y-6">
                    {/* Full Name */}
                    <div>
                        <label className="block text-lg font-medium text-gray-900 mb-3">
                            Your Full Name <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Input
                                    placeholder="First Name"
                                    value={data.firstName}
                                    onChange={(e) => handleChange('firstName', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                        errors.firstName ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                />
                                {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                            </div>
                            <div>
                                <Input
                                    placeholder="Last Name"
                                    value={data.lastName}
                                    onChange={(e) => handleChange('lastName', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                        errors.lastName ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                />
                                {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                            </div>
                        </div>
                    </div>

                    {/* Age */}
                    <div>
                        <label className="block text-lg font-medium text-gray-900 mb-3">
                            Your Age <span className="text-red-500">*</span>
                        </label>
                        <div className="max-w-xs">
                            <Input
                                placeholder="Age"
                                value={data.age}
                                onChange={(e) => handleChange('age', e.target.value)}
                                className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                    errors.age ? 'border-red-500' : 'border-gray-300'
                                }`}
                            />
                            {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
                        </div>
                    </div>

                    {/* Address */}
                    <div>
                        <label className="block text-lg font-medium text-gray-900 mb-3">
                            Address <span className="text-red-500">*</span>
                        </label>
                        <Input
                            placeholder="Full Address"
                            value={data.address}
                            onChange={(e) => handleChange('address', e.target.value)}
                            className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                errors.address ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-lg font-medium text-gray-900 mb-3">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            placeholder="Say Something...."
                            value={data.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            rows={6}
                            className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent resize-none ${
                                errors.description ? 'border-red-500' : 'border-gray-300'
                            }`}
                        />
                        {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-12">
                    <Button
                        onClick={onBack}
                        variant="link"
                        className="text-gray-900 font-medium">
                        <ArrowLeft className="w-4 h-4 text-gray-900" />
                        Back
                    </Button>
                    <Button
                        onClick={handleNext}
                        className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium text-lg">
                        Next
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default BasicDetailsStep
