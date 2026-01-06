'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, Loader2 } from 'lucide-react'
import useUserStore from '@/store/userStore'
import { toast } from 'sonner'
import { indianStates } from '@/lib/constants'
import { apiClient } from '@/lib/api'

const BasicDetailsStep = ({ onNext, onBack, formData }) => {
    const { user } = useUserStore()
    const [data, setData] = useState({
        firstName: formData.firstName || user?.firstName || '',
        lastName: formData.lastName || user?.lastName || '',
        age: formData.age || '',
        address: {
            street: formData.address?.street || '',
            city: formData.address?.city || '',
            state: formData.address?.state || '',
            pincode: formData.address?.pincode || '',
        },
        description: formData.description || ''
    })
    const [errors, setErrors] = useState({})
    const [isFetchingPincode, setIsFetchingPincode] = useState(false)

    // Effect to fetch city/state from pincode
    // useEffect(() => {
    //     const fetchPincodeData = async () => {
    //         if (data.address.pincode.length === 6) {
    //             setIsFetchingPincode(true);
    //             try {
    //                 const result = await apiClient.get(`/pincode/${data.address.pincode}`);
    //                 if (result.success) {
    //                     const postOffice = result.data[0].PostOffice[0];
    //                     setData(prev => ({
    //                         ...prev,
    //                         address: {
    //                             ...prev.address,
    //                             city: postOffice.District,
    //                             state: postOffice.State
    //                         }
    //                     }));
    //                 } else {
    //                     toast.error(result.message || 'Invalid Pincode. City and State not found.');
    //                 }
    //             } catch (error) {
    //                 console.error('Failed to fetch pincode data:', error);
    //                 toast.error(error.message || 'Could not fetch city and state for the pincode.');
    //             } finally {
    //                 setIsFetchingPincode(false);
    //             }
    //         }
    //     };
    //     fetchPincodeData();
    // }, [data.address.pincode]);


    const handleChange = (field, value) => {
        if (field.startsWith('address.')) {
            const addressField = field.split('.')[1]
            setData(prev => ({
                ...prev,
                address: { ...prev.address, [addressField]: value }
            }))
            if (errors[addressField]) {
                setErrors(prev => ({ ...prev, [addressField]: '' }))
            }
        } else {
            setData((prev) => ({ ...prev, [field]: value }))
            if (errors[field]) {
                setErrors((prev) => ({ ...prev, [field]: '' }))
            }
        }
    }

    const validateForm = () => {
        const newErrors = {}
        const { firstName, lastName, age, address, description } = data

        if (!firstName.trim()) newErrors.firstName = 'First name is required'
        if (!lastName.trim()) newErrors.lastName = 'Last name is required'
        
        if (!age.trim()) {
            newErrors.age = 'Age is required'
        } else if (!/^\d+$/.test(age.trim()) || parseInt(age) < 1 || parseInt(age) > 120) {
            newErrors.age = 'Please enter a valid age'
        }

        // if (!address.street.trim()) {
        //     newErrors.street = 'Street is required'
        // } else if (address.street.trim().length < 16) {
        //     newErrors.street = 'Street must be at least 16 characters long'
        // }
        // if (!address.city.trim()) newErrors.city = 'City is required'
        // if (!address.state.trim()) newErrors.state = 'State is required'
        // if (!address.pincode.trim()) {
        //     newErrors.pincode = 'Pincode is required'
        // } else if (!/^\d{6}$/.test(address.pincode.trim())) {
        //      newErrors.pincode = 'Please enter a valid 6-digit pincode'
        // }

        if (!description.trim()) newErrors.description = 'Description is required'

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
                                    className={`w-full px-4 py-3 border rounded-lg ${errors.firstName ? 'border-red-500' : 'border-gray-300'}`}
                                />
                                {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                            </div>
                            <div>
                                <Input
                                    placeholder="Last Name"
                                    value={data.lastName}
                                    onChange={(e) => handleChange('lastName', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg ${errors.lastName ? 'border-red-500' : 'border-gray-300'}`}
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
                                className={`w-full px-4 py-3 border rounded-lg ${errors.age ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
                        </div>
                    </div>

                    {/* Address */}
                    {/* <div>
                        <label className="block text-lg font-medium text-gray-900 mb-3">
                            Address <span className="text-red-500">*</span>
                        </label>
                        <div className="space-y-4">
                             <Input
                                placeholder="Street Address"
                                value={data.address.street}
                                onChange={(e) => handleChange('address.street', e.target.value)}
                                className={`w-full px-4 py-3 border rounded-lg ${errors.street ? 'border-red-500' : 'border-gray-300'}`}
                            />
                            {errors.street && <p className="text-red-500 text-sm mt-1">{errors.street}</p>}
                            
                            <div className="relative">
                                <Input
                                    placeholder="Pincode"
                                    value={data.address.pincode}
                                    onChange={(e) => handleChange('address.pincode', e.target.value)}
                                    className={`w-full px-4 py-3 border rounded-lg ${errors.pincode ? 'border-red-500' : 'border-gray-300'}`}
                                />
                                {isFetchingPincode && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-gray-400" />}
                                {errors.pincode && <p className="text-red-500 text-sm mt-1">{errors.pincode}</p>}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Input
                                        placeholder="City"
                                        value={data.address.city}
                                        onChange={(e) => handleChange('address.city', e.target.value)}
                                        className={`w-full px-4 py-3 border rounded-lg ${errors.city ? 'border-red-500' : 'border-gray-300'}`}
                                    />
                                    {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                                </div>
                                <div>
                                    <Select value={data.address.state} onValueChange={(value) => handleChange('address.state', value)}>
                                        <SelectTrigger className={`w-full px-4 py-3 border rounded-lg ${errors.state ? 'border-red-500' : 'border-gray-300'}`}>
                                            <SelectValue placeholder="Select State" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {indianStates.map(state => (
                                                <SelectItem key={state} value={state}>{state}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.state && <p className="text-red-500 text-sm mt-1">{errors.state}</p>}
                                </div>
                            </div>
                        </div>
                    </div> */}

                    {/* Description */}
                    <div>
                        <label className="block text-lg font-medium text-gray-900 mb-3">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            placeholder="Tell us about your skin concerns, goals, and current routine..."
                            value={data.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            rows={6}
                            className={`w-full px-4 py-3 border rounded-lg resize-none ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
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
                        <ArrowLeft className="w-4 h-4 text-gray-900 mr-2" />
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
