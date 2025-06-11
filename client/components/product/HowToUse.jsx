'use client';

import Image from 'next/image';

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
              <div className="text-center mb-12">
                  <div className="flex items-center justify-center gap-2 mb-4">
                      <h2 className="text-4xl font-semibold text-gray-900">How to use</h2>
                  </div>
              </div>

              <div className="bg-primary/25 py-16 rounded-2xl">
                  {/* Steps Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
                      {stepsToShow.map((step, index) => (
                          <div
                              key={step.id}
                              className="group">
                              {/* Step Card */}
                              <div className="bg-white p-4 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300">
                                  {/* Step Image with Badge */}
                                  <div className="relative aspect-[4/3]">
                                      <Image
                                          src={step.image}
                                          alt={step.title}
                                          fill
                                          className="object-cover rounded-2xl"
                                          onError={(e) => {
                                              // Fallback to placeholder if image fails to load
                                              e.target.style.display = 'none'
                                          }}
                                      />
                                      {/* Fallback placeholder */}
                                      {!step.image && (
                                          <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                              <div className="text-center">
                                                  <div className="w-16 h-16 bg-white rounded-full mx-auto mb-3 flex items-center justify-center shadow-sm">
                                                      <span className="text-2xl">🧴</span>
                                                  </div>
                                                  <p className="text-gray-600 text-sm font-medium">{step.title}</p>
                                              </div>
                                          </div>
                                      )}
                                      {/* Step Badge - positioned on top of image */}
                                      <div className="absolute top-4 left-4">
                                          <span className="bg-white/90 backdrop-blur-sm text-gray-900 px-3 py-1 rounded-md text-sm font-medium shadow-sm">
                                              {step.step}
                                          </span>
                                      </div>
                                  </div>

                                 
                                      <div className="rounded-lg px-4 py-3 text-left">
                                          <h3 className="text-sm font-medium text-gray-700">{step.title}</h3>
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
