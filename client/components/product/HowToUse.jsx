'use client';

import Image from 'next/image';
import { Heading } from '../ui/heading';

const HowToUse = ({ steps = [] }) => {
  // Default steps if none provided
  const defaultSteps = [
    {
      id: 1,
      step: "Step 1:",
      title: "Wash your Face",
      image: "/images/how-to-use/step1.png",
      description: "Start with clean, damp skin. Gently cleanse your face with lukewarm water to prepare for application."
    },
    {
      id: 2,
      step: "Step 2:", 
      title: "Apply the Facewash",
      image: "/images/how-to-use/step2.png",
      description: "Apply a small amount of the product to your fingertips and gently massage in circular motions across your face."
    },
    {
      id: 3,
      step: "Step 1:",
      title: "Wash your Face again", 
      image: "/images/how-to-use/step3.png",
      description: "Rinse thoroughly with lukewarm water and gently pat dry with a clean towel for best results."
    }
  ];

  const stepsToShow = steps.length > 0 ? steps : defaultSteps;

  return (
      <section>
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
              {/* Section Title */}
              <Heading title="How to use" />

              <div className="bg-primary/25 py-8 lg:py-16 rounded-xl lg:rounded-2xl">
                  {/* Steps Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8 max-w-5xl mx-auto px-4 lg:px-0">
                      {stepsToShow.map((step, index) => (
                          <div
                              key={step.id}
                              className="group">
                              {/* Step Card */}
                              <div className="bg-white p-3 lg:p-4 rounded-xl lg:rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                                  {/* Step Image with Badge */}
                                  <div className="relative aspect-[4/3]">
                                      <Image
                                          src={step.image}
                                          alt={step.title}
                                          fill
                                          className="object-cover rounded-lg lg:rounded-2xl"
                                          onError={(e) => {
                                              // Fallback to placeholder if image fails to load
                                              e.target.style.display = 'none'
                                          }}
                                      />
                                      {/* Fallback placeholder */}
                                      {!step.image && (
                                          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center rounded-lg lg:rounded-2xl">
                                              <div className="text-center">
                                                  <div className="w-12 h-12 lg:w-16 lg:h-16 bg-white rounded-full mx-auto mb-2 lg:mb-3 flex items-center justify-center shadow-sm">
                                                      <span className="text-xl lg:text-2xl">🧴</span>
                                                  </div>
                                                  <p className="text-gray-600 text-xs lg:text-sm font-medium">{step.title}</p>
                                              </div>
                                          </div>
                                      )}
                                      {/* Step Badge - positioned on top of image */}
                                      <div className="absolute top-2 left-2 lg:top-4 lg:left-4">
                                          <span className="bg-white/90 backdrop-blur-sm text-gray-900 px-2 py-1 lg:px-3 rounded-md text-xs lg:text-sm font-medium shadow-sm">
                                              {step.step}
                                          </span>
                                      </div>
                                  </div>

                                 
                                      <div className="rounded-lg px-3 py-2 lg:px-4 lg:py-3 text-left">
                                          <h3 className="text-xs lg:text-sm font-medium text-gray-700">{step.title}</h3>
                                      </div>
                                
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      </section>
  )
};

export default HowToUse;
