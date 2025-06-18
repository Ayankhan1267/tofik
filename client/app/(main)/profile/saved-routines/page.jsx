'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { ChevronRight, Sun, Sunset, Moon } from 'lucide-react'

const SavedRoutinesPage = () => {
    const routines = [
        {
            id: 1,
            name: 'Morning Routines',
            icon: Sun,
            iconColor: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
            borderColor: 'border-yellow-100'
        },
        {
            id: 2,
            name: 'Evening Routines',
            icon: Sunset,
            iconColor: 'text-orange-600',
            bgColor: 'bg-orange-50',
            borderColor: 'border-orange-100'
        },
        {
            id: 3,
            name: 'Night Routines',
            icon: Moon,
            iconColor: 'text-blue-600',
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-100'
        }
    ]

    const routineSteps = [
        {
            step: 1,
            title: 'Cleanser',
            description: 'Gently removes oil and dirt without drying your skin.',
            image: '/images/product1.png'
        },
        {
            step: 2,
            title: 'Serum',
            description: 'Targets your skin concern - brightening, acne, or hydration.',
            image: '/images/product1.png'
        },
        {
            step: 3,
            title: 'Sunscreen',
            description: 'Protects from sun damage, essential for all skin types.',
            image: '/images/product1.png'
        }
    ]

    return (
        <div>
            {/* Header */}
            <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900">Saved Routine</h1>
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Schedule */}
                    <div>
                        <div className="border border-teal-100 bg-[#D4F2F4] rounded-lg">
                            <h2 className="text-lg font-medium text-gray-900 p-6">Schedule</h2>
                            <div className="space-y-0 bg-white rounded-b-lg">
                                {routines.map((routine, index) => {
                                    const Icon = routine.icon
                                    return (
                                        <div
                                            key={routine.id}
                                            className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200 ${
                                                index !== routines.length - 1 ? 'border-b border-gray-100' : ''
                                            } ${index === 0 ? 'rounded-t-none' : ''} ${index === routines.length - 1 ? 'rounded-b-lg' : ''}`}>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center space-x-3">
                                                    <div className={`p-2 rounded-lg ${routine.bgColor} ${routine.borderColor} border`}>
                                                        <Icon className={`h-5 w-5 ${routine.iconColor}`} />
                                                    </div>
                                                    <span className="font-medium text-gray-900">{routine.name}</span>
                                                </div>
                                                <ChevronRight className="h-4 w-4 text-gray-400" />
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Recommended Products */}
                    <div>
                        <div className="border border-teal-100 bg-[#D4F2F4] rounded-lg">
                            <h2 className="text-lg font-medium text-gray-900 p-6">Recommended Products</h2>
                            <div className="space-y-0 bg-white rounded-b-lg">
                                {routineSteps.map((step, index) => (
                                    <div
                                        key={step.step}
                                        className={`p-4 ${
                                            index !== routineSteps.length - 1 ? 'border-b border-gray-100' : ''
                                        } ${index === 0 ? 'rounded-t-none' : ''} ${index === routineSteps.length - 1 ? 'rounded-b-lg' : ''}`}>
                                        <div className="flex items-center space-x-4">
                                            <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                                                <Image
                                                    src={step.image}
                                                    alt={step.title}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex items-center space-x-2 mb-1">
                                                    <span className="text-sm font-medium text-gray-500">Step {step.step}:</span>
                                                    <span className="text-sm font-semibold text-gray-900">{step.title}</span>
                                                </div>
                                                <p className="text-xs text-gray-600 leading-relaxed">{step.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SavedRoutinesPage
