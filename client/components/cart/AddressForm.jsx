'use client'

import { useState, useEffect } from 'react'
import { SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api'

const AddressForm = ({ onBack, onSubmit }) => {
    const [formData, setFormData] = useState({
        pincode: '',
        houseNumber: '',
        roadName: '',
        city: '',
        state: '',
        isDefault: true,
        name: '',
        phone: '',
        email: ''
    })

    const [errors, setErrors] = useState({})
    const [isFetchingPincode, setIsFetchingPincode] = useState(false)

    // Effect to fetch city/state from pincode
    useEffect(() => {
        const fetchPincodeData = async () => {
            if (formData.pincode.length === 6) {
                setIsFetchingPincode(true);
                try {
                    const result = await apiClient.get(`/pincode/${formData.pincode}`);
                    if (result.success) {
                        const postOffice = result.data[0].PostOffice[0];
                        setFormData(prev => ({
                            ...prev,
                            city: postOffice.District,
                            state: postOffice.State
                        }));
                    } else {
                        toast.error(result.message || 'Invalid Pincode. City and State not found.');
                    }
                } catch (error) {
                    console.error('Failed to fetch pincode data:', error);
                    toast.error(error.message || 'Could not fetch city and state for the pincode.');
                } finally {
                    setIsFetchingPincode(false);
                }
            }
        };
        fetchPincodeData();
    }, [formData.pincode]);


    const handleInputChange = (field, value) => {
        setFormData((prev) => ({
            ...prev,
            [field]: value
        }))

        if (errors[field]) {
            setErrors((prev) => ({
                ...prev,
                [field]: ''
            }))
        }
    }

    const validateForm = () => {
        const newErrors = {}

        if (!formData.pincode.trim()) {
            newErrors.pincode = 'Pincode is required'
        } else if (!/^\d{6}$/.test(formData.pincode.trim())) {
            newErrors.pincode = 'Please enter a valid 6-digit pincode'
        }
        
        if (!formData.city.trim()) {
            newErrors.city = 'City is required'
        }
        
        if (!formData.state.trim()) {
            newErrors.state = 'State is required'
        }

        if (!formData.houseNumber.trim()) {
            newErrors.houseNumber = 'House/Flat/Office number is required'
        }

        if (!formData.roadName.trim()) {
            newErrors.roadName = 'Road Name/Area/Colony is required'
        } else if (formData.roadName.trim().length < 3) {
            newErrors.roadName = 'Address must be at least 3 characters long'
        }

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required'
        } else if (formData.name.trim().length < 2) {
            newErrors.name = 'Name must be at least 2 characters long'
        } else if (!/^[a-zA-Z\s]+$/.test(formData.name.trim())) {
            newErrors.name = 'Name should only contain letters and spaces'
        }

        if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            newErrors.email = 'Please enter a valid email address'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = () => {
        if (validateForm()) {
            onSubmit(formData)
        }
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
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
                        <div className="space-y-4">
                            <div className="relative">
                                <Input
                                    placeholder="Pincode"
                                    value={formData.pincode}
                                    onChange={(e) => handleInputChange('pincode', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                        errors.pincode ? 'border-red-500' : 'border-gray-200'
                                    }`}
                                />
                                {isFetchingPincode && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-gray-400" />}
                                {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Input
                                        placeholder="City"
                                        value={formData.city}
                                        onChange={(e) => handleInputChange('city', e.target.value)}
                                        className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                            errors.city ? 'border-red-500' : 'border-gray-200'
                                        }`}
                                    />
                                    {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                                </div>
                                <div>
                                     <Input
                                        placeholder="State"
                                        value={formData.state}
                                        onChange={(e) => handleInputChange('state', e.target.value)}
                                        className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                            errors.state ? 'border-red-500' : 'border-gray-200'
                                        }`}
                                    />
                                    {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                                </div>
                            </div>

                            <div>
                                <Input
                                    placeholder="House/Flat/Office no."
                                    value={formData.houseNumber}
                                    onChange={(e) => handleInputChange('houseNumber', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                        errors.houseNumber ? 'border-red-500' : 'border-gray-200'
                                    }`}
                                />
                                {errors.houseNumber && <p className="text-red-500 text-xs mt-1">{errors.houseNumber}</p>}
                            </div>

                            <div>
                                <textarea
                                    placeholder="Road Name/Area/Colony"
                                    value={formData.roadName}
                                    onChange={(e) => handleInputChange('roadName', e.target.value)}
                                    rows={4}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent resize-none ${
                                        errors.roadName ? 'border-red-500' : 'border-gray-200'
                                    }`}
                                />
                                {errors.roadName && <p className="text-red-500 text-xs mt-1">{errors.roadName}</p>}
                            </div>
                        </div>

                        <div className="flex items-center justify-between mt-6">
                            <span className="text-gray-900 font-medium">Use as default address</span>
                            <Switch
                                checked={formData.isDefault}
                                onCheckedChange={(checked) => handleInputChange('isDefault', checked)}
                                className="data-[state=checked]:bg-primary"
                            />
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Info</h3>
                        <div className="space-y-4">
                            <div>
                                <Input
                                    placeholder="Name"
                                    value={formData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                        errors.name ? 'border-red-500' : 'border-gray-200'
                                    }`}
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <Input
                                    placeholder="Phone"
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => handleInputChange('phone', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                        errors.phone ? 'border-red-500' : 'border-gray-200'
                                    }`}
                                />
                                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                            </div>

                            <div>
                                <Input
                                    placeholder="Email ID (Optional)"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleInputChange('email', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg text-gray-700 placeholder-gray-400 focus:ring-2 focus:ring-primary focus:border-transparent ${
                                        errors.email ? 'border-red-500' : 'border-gray-200'
                                    }`}
                                />
                                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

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
