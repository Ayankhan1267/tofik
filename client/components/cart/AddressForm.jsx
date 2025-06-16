'use client'

import { useState } from 'react'
import { SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft } from 'lucide-react'

const AddressForm = ({ onBack, onSubmit }) => {
    const [formData, setFormData] = useState({
        pincode: '',
        houseNumber: '',
        roadName: '',
        isDefault: true,
        name: '',
        phone: '',
        email: ''
    })

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }))
    }

    const handleSubmit = () => {
        // Basic validation
        if (!formData.pincode || !formData.houseNumber || !formData.roadName || !formData.name || !formData.phone) {
            alert('Please fill in all required fields')
            return
        }

        onSubmit(formData)
    }

    return (
        <>
            <SheetHeader className="px-6 py-4 border-b">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <SheetTitle className="text-left text-xl font-semibold text-gray-900">Add New Address</SheetTitle>
                </div>
            </SheetHeader>

            <div className="flex-1 overflow-auto p-6">
                <div className="space-y-6">
                    {/* Address Section */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
                        <div className="space-y-4">
                            <Input
                                placeholder="Pincode"
                                value={formData.pincode}
                                onChange={(e) => handleInputChange('pincode', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent"
                            />

                            <Input
                                placeholder="House/Flat/Office no."
                                value={formData.houseNumber}
                                onChange={(e) => handleInputChange('houseNumber', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent"
                            />

                            <textarea
                                placeholder="Road Name/Area/Colony"
                                value={formData.roadName}
                                onChange={(e) => handleInputChange('roadName', e.target.value)}
                                rows={4}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                            />
                        </div>

                        {/* Use as default address toggle */}
                        <div className="flex items-center justify-between mt-6">
                            <span className="text-gray-900 font-medium">Use as default address</span>
                            <Switch
                                checked={formData.isDefault}
                                onCheckedChange={(checked) => handleInputChange('isDefault', checked)}
                                className="data-[state=checked]:bg-primary"
                            />
                        </div>
                    </div>

                    {/* Contact Info Section */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Info</h3>
                        <div className="space-y-4">
                            <Input
                                placeholder="Name"
                                value={formData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent"
                            />

                            <Input
                                placeholder="Phone"
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent"
                            />

                            <Input
                                placeholder="Email ID (Optional)"
                                type="email"
                                value={formData.email}
                                onChange={(e) => handleInputChange('email', e.target.value)}
                                className="w-full px-4 py-3 border border-gray-200 rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Ship to this address button */}
            <div className="border-t bg-white p-6">
                <Button
                    onClick={handleSubmit}
                    className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-lg font-medium text-md">
                    SHIP TO THIS ADDRESS
                </Button>
            </div>
        </>
    )
}

export default AddressForm
