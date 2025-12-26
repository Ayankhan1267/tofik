'use client'

import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'

const IntroductionStep = ({ onNext }) => {
    return (
        <div className="min-h-[calc(100vh-80px)] bg-white px-6 md:py-12 py-4">
            <div className="max-w-6xl mx-auto">
               
                <div className="grid grid-cols-1 lg:grid-cols-2 md:gap-48 gap-5 items-center min-h-[500px] ">
                    {/* Left Side - Content */}
                     <div className="flex md:hidden  justify-between items-center mt-16 ">
                    <Button
                        variant="link"
                        className="text-gray-900 font-medium">
                        <ArrowLeft className="w-4 h-4 text-gray-900" />
                        Back
                    </Button>
                    <Button
                        onClick={() => onNext()}
                        className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium text-lg">
                        Next
                    </Button>
                </div>
                    <div className="space-y-8">
                        <div>
                            <h1 className="text-4xl font-semibold text-gray-900 mb-6">
                                Tell Us About Your <span className="text-primary">Skin</span>
                            </h1>
                            <p className="text-gray-900 text-md leading-relaxed">
                                Welcome! Let's begin by understanding your skin better. A personalized skincare journey starts with knowing your skin
                                type, concerns, and lifestyle. Your information helps us recommend the right products tailored just for you.
                            </p>
                        </div>
                    </div>

                    {/* Right Side - Illustration */}
                    <div className="flex justify-center">
                        <Image
                            src="/images/know-about-skin-intro.png"
                            alt="Skin Analysis"
                            width={500}
                            height={500}
                            quality={100}
                            className="w-full h-full object-contain rounded-lg"
                        />
                    </div>
                </div>

                {/* Navigation */}
                <div className="md:flex hidden justify-between items-center mt-16">
                    <Button
                        variant="link"
                        className="text-gray-900 font-medium">
                        <ArrowLeft className="w-4 h-4 text-gray-900" />
                        Back
                    </Button>
                    <Button
                        onClick={() => onNext()}
                        className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium text-lg">
                        Next
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default IntroductionStep
