'use client'

import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Sun, Sunset, Moon, ChevronRight } from 'lucide-react'
import { useSkinProfile } from '@/hooks/useSkinProfile'
import Link from 'next/link'

const getPrimaryImage = (images) => {
    if (!images || images.length === 0) return '/images/product-placeholder.png'
    const primary = images.find((img) => img.isPrimary)
    return primary ? primary.url : images[0].url
}

const RoutineStep = ({ step }) => {
    const hasProduct = !!step.recommendedProduct
    const product = step.recommendedProduct

    return (
        <div className="p-4 border-b border-gray-100 last:border-b-0">
            <div className="flex items-start space-x-4">
                {hasProduct && (
                    <div className="relative w-16 h-16 lg:w-20 lg:h-20 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                        <Image
                            src={getPrimaryImage(product.images)}
                            alt={product.name}
                            fill
                            className="object-cover"
                        />
                    </div>
                )}
                <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-medium text-gray-500">Step {step.step}:</span>
                        <span className="text-sm font-semibold text-gray-900">{step.productType}</span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed mb-3">{step.description}</p>
                    {hasProduct && (
                        <div className="flex flex-col space-y-2 mt-2">
                            <span className="text-sm font-medium text-gray-700">Product: {product.name}</span>
                            <Link href={`/products/${product.slug}/${product._id}`} passHref target='_blank'>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="text-primary border-primary hover:bg-primary hover:text-white">
                                    Checkout Product <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

const RoutineSection = ({ title, icon: Icon, steps, iconColor, bgColor, borderColor }) => (
    <div className={`border ${borderColor} ${bgColor} rounded-lg`}>
        <div className="flex items-center space-x-3 p-4">
            <div className={`p-2 rounded-lg ${bgColor} ${borderColor} border`}>
                <Icon className={`h-5 w-5 ${iconColor}`} />
            </div>
            <h2 className="text-lg font-medium text-gray-900">{title}</h2>
        </div>
        <div className="space-y-0 bg-white rounded-b-lg">
            {steps && steps.length > 0 ? (
                steps.map((stepInfo) => <RoutineStep key={stepInfo.step} step={stepInfo} />)
            ) : (
                <p className="p-4 text-center text-gray-500">No steps in this routine yet.</p>
            )}
        </div>
    </div>
)

const SavedRoutinesPage = () => {
    const { data: skinProfile, isLoading, isError } = useSkinProfile()

    if (isLoading) {
        return (
            <div className="p-4 lg:p-6 text-center">
                <p>Loading your saved routines...</p>
            </div>
        )
    }

    if (isError) {
        return (
            <div className="p-4 lg:p-6 text-center text-red-500">
                <p>Could not load your routines. Please try again later.</p>
            </div>
        )
    }

    const { skinRoutine } = skinProfile || {}

    if (!skinRoutine || (!skinRoutine.morning?.length && !skinRoutine.evening?.length && !skinRoutine.night?.length)) {
        return (
            <div className="p-4 lg:p-6 text-center">
                <p>You don&apos;t have any saved routines yet. Get a consultation to build your routine!</p>
            </div>
        )
    }

    const routineConfig = [
        {
            title: 'Morning Routine',
            icon: Sun,
            steps: skinRoutine.morning,
            iconColor: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
            borderColor: 'border-yellow-100'
        },
        {
            title: 'Evening Routine',
            icon: Sunset,
            steps: skinRoutine.evening,
            iconColor: 'text-orange-600',
            bgColor: 'bg-orange-50',
            borderColor: 'border-orange-100'
        },
        {
            title: 'Night Routine',
            icon: Moon,
            steps: skinRoutine.night,
            iconColor: 'text-blue-600',
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-100'
        }
    ]

    return (
        <div className="p-4 lg:p-6">
            <div className="grid grid-cols-1 gap-6 lg:gap-8">
                {routineConfig.map((routine) => (
                    <RoutineSection key={routine.title} {...routine} />
                ))}
            </div>
        </div>
    )
}

export default SavedRoutinesPage
