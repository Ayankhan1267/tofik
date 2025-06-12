import React from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { FlaskConical, HelpCircle, Package } from 'lucide-react'


function FAQs({product}) {
  return (
      <div className="max-w-4xl mx-auto border border-gray-200 rounded-lg">
          <Accordion
              type="single"
              collapsible
              className="space-y-4">
              {/* Product Details */}
              <AccordionItem
                  value="details"
                  className=" px-6">
                  <AccordionTrigger className="text-lg font-semibold text-gray-900 hover:no-underline py-4">
                      <div className="flex items-center gap-3">
                          <Package className='w-6 h-6 text-primary' />
                          Product Details
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6 text-gray-700 leading-relaxed">
                      <div className="space-y-4">
                          <p>
                              This premium face oil is formulated with carefully selected natural ingredients to provide deep nourishment and visible
                              results.
                          </p>
                          <ul className="list-disc list-inside space-y-2">
                              <li>Suitable for all skin types, especially oily skin</li>
                              <li>Lightweight, non-greasy formula</li>
                              <li>Absorbs quickly into the skin</li>
                              <li>Clinically tested for safety and efficacy</li>
                              <li>Free from harmful chemicals and parabens</li>
                          </ul>
                      </div>
                  </AccordionContent>
              </AccordionItem>

              {/* Ingredients */}
              <AccordionItem
                  value="ingredients"
                  className="px-6">
                  <AccordionTrigger className="text-lg font-semibold text-gray-900 hover:no-underline py-2">
                      <div className="flex items-center gap-3">
                          <FlaskConical className='w-6 h-6 text-primary' />
                          Ingredients
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6">
                      <div className="space-y-4">
                          <div className="flex flex-wrap gap-2">
                              {product.ingredients.map((ingredient, index) => (
                                  <Badge
                                      key={index}
                                      variant="secondary"
                                      className="bg-cyan-100 text-cyan-700">
                                      {ingredient}
                                  </Badge>
                              ))}
                              <Badge
                                  variant="secondary"
                                  className="bg-gray-100 text-gray-600">
                                  +16 more
                              </Badge>
                          </div>
                          <p className="text-gray-700">
                              Our formula combines the power of natural ingredients with advanced skincare science to deliver optimal results.
                          </p>
                      </div>
                  </AccordionContent>
              </AccordionItem>

              {/* FAQ */}
              <AccordionItem
                  value="faq"
                  className="  px-6">
                  <AccordionTrigger className="text-lg font-semibold text-gray-900 hover:no-underline py-2">
                      <div className="flex items-center gap-3">
                          <HelpCircle className='w-6 h-6 text-primary' />
                          FAQ'S
                      </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-6">
                      <div className="space-y-4">
                          <div>
                              <h4 className="font-medium text-gray-900 mb-2">How often should I use this product?</h4>
                              <p className="text-gray-700">Use twice daily, morning and evening, after cleansing for best results.</p>
                          </div>
                          <div>
                              <h4 className="font-medium text-gray-900 mb-2">Is this suitable for sensitive skin?</h4>
                              <p className="text-gray-700">Yes, our formula is gentle and suitable for all skin types, including sensitive skin.</p>
                          </div>
                          <div>
                              <h4 className="font-medium text-gray-900 mb-2">When will I see results?</h4>
                              <p className="text-gray-700">
                                  Most customers notice visible improvements in skin texture and glow within 10 days of regular use.
                              </p>
                          </div>
                      </div>
                  </AccordionContent>
              </AccordionItem>
          </Accordion>
      </div>
  )
}

export default FAQs