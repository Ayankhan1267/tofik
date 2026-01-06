'use client'

import { useState, useEffect } from 'react'
import { SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { ArrowLeft, MapPin, Plus, Edit2, Loader2, Check, CreditCard, DollarSign, IndianRupeeIcon } from 'lucide-react'
import { useGetProfile, useAddAddress, useUpdateAddress } from '@/hooks/useAuth'
import useUserStore from '@/store/userStore'
import useCartStore from '@/store/cartStore'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api' // Import apiClient

const AddressSelection = ({ onBack, onSubmit }) => {
    const { user } = useUserStore()
    const { paymentMethod, setPaymentMethod } = useCartStore()
    const { data: profileData, isLoading: profileLoading, refetch } = useGetProfile()
    const addAddressMutation = useAddAddress()
    const updateAddressMutation = useUpdateAddress()

    const [addresses, setAddresses] = useState([])
    const [selectedAddressId, setSelectedAddressId] = useState(null)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingAddress, setEditingAddress] = useState(null)
    const [formData, setFormData] = useState({
        pincode: '',
        city: '',
        state: '',
        street: '',
        landmark: '',
        type: 'home',
        country: 'India',
        isDefault: false,
        name: '',
        email: ''
    })
    const [errors, setErrors] = useState({})
    const [isFetchingPincode, setIsFetchingPincode] = useState(false)

    // Initialize addresses and user data
    useEffect(() => {
        const userData = profileData?.data || user
        if (userData?.addresses) {
            setAddresses(userData.addresses)
            // Auto-select default address or first address
            const defaultAddress = userData.addresses.find((addr) => addr.isDefault) || userData.addresses[0]
            if (defaultAddress && !selectedAddressId) {
                setSelectedAddressId(defaultAddress._id)
            }
        }

        // Update user data when userData changes
        if (userData) {
            const fullName =
                userData.firstName && userData.lastName ? `${userData.firstName} ${userData.lastName}` : userData.firstName || userData.name || ''

            // Always update contact info when user data changes
            setFormData((prev) => ({
                ...prev,
                name: fullName,
                email: userData.email || ''
            }))
        }
    }, [profileData, user, selectedAddressId])

    // Fetch city and state from pincode
    useEffect(() => {
        const fetchPincodeData = async () => {
            if (formData.pincode.length === 6) {
                setIsFetchingPincode(true)
                try {
                    const result = await apiClient.get(`/pincode/${formData.pincode}`)
                    if (result.success) {
                        const postOffice = result.data[0].PostOffice[0]
                        setFormData((prev) => ({
                            ...prev,
                            city: postOffice.District,
                            state: postOffice.State
                        }))
                    } else {
                        toast.error(result.message || 'Invalid Pincode. City and State not found.')
                        setFormData((prev) => ({
                            ...prev,
                            city: '',
                            state: ''
                        }))
                    }
                } catch (error) {
                    console.error('Failed to fetch pincode data:', error)
                    toast.error(error.message || 'Could not fetch city and state for the pincode.')
                    setFormData((prev) => ({
                        ...prev,
                        city: '',
                        state: ''
                    }))
                } finally {
                    setIsFetchingPincode(false)
                }
            } else if (formData.pincode.length < 6 && (formData.city || formData.state)) {
                // Clear city and state if pincode is incomplete
                setFormData((prev) => ({
                    ...prev,
                    city: '',
                    state: ''
                }))
            }
        }

        fetchPincodeData()
    }, [formData.pincode])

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

        if (!formData.street.trim()) {
            newErrors.street = 'Street address is required'
        } else if (formData.street.trim().length < 16) {
            newErrors.street = 'Street address must be at least 16 characters'
        }

        if (!formData.landmark.trim()) {
            newErrors.landmark = 'Landmark is required'
        } else if (formData.landmark.trim().length < 10) {
            newErrors.landmark = 'Landmark must be at least 10 characters'
        }

        // Name and email validation removed since they're managed in UserInfoForm step

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const resetForm = () => {
        const userData = profileData?.data || user
        const fullName =
            userData?.firstName && userData?.lastName ? `${userData.firstName} ${userData.lastName}` : userData?.firstName || userData?.name || ''

        setFormData({
            pincode: '',
            city: '',
            state: '',
            street: '',
            landmark: '',
            type: 'home',
            country: 'India',
            isDefault: false,
            name: fullName,
            email: userData?.email || ''
        })
        setShowAddForm(false)
        setEditingAddress(null)
        setErrors({})
    }

    const handleAddAddress = async () => {
        if (!validateForm()) {
            console.log('❌ Form validation failed')
            return
        }

        const addressData = {
            type: formData.type,
            street: formData.street.trim(),
            city: formData.city.trim(),
            state: formData.state.trim(),
            pincode: formData.pincode.trim(),
            landmark: formData.landmark.trim(),
            country: formData.country,
            isDefault: formData.isDefault
        }

        addAddressMutation.mutate(addressData, {
            onSuccess: (response) => {
                // Refetch profile to get updated addresses
                refetch()

                // Reset form and close add form
                resetForm()

                // Success message will be shown by the mutation hook
            },
            onError: (error) => {
                console.error('❌ Failed to add address:', error)
                // Error is already handled by the hook, but we can add custom handling here if needed
            }
        })
    }

    const handleUpdateAddress = async () => {
        if (!validateForm()) {
            console.log('❌ Form validation failed')
            return
        }

        const addressData = {
            type: formData.type,
            street: formData.street.trim(),
            city: formData.city.trim(),
            state: formData.state.trim(),
            pincode: formData.pincode.trim(),
            landmark: formData.landmark.trim(),
            country: formData.country,
            isDefault: formData.isDefault
        }

        updateAddressMutation.mutate(
            { addressId: editingAddress, addressData },
            {
                onSuccess: (response) => {
                    console.log('✅ Address updated successfully:', response)

                    // Refetch profile to get updated addresses
                    refetch()

                    // Reset form and close edit form
                    resetForm()

                    // Success message will be shown by the mutation hook
                },
                onError: (error) => {
                    console.error('❌ Failed to update address:', error)
                    // Error is already handled by the hook, but we can add custom handling here if needed
                }
            }
        )
    }

    const handleEditAddress = (address) => {
        setFormData({
            pincode: address.pincode,
            city: address.city,
            state: address.state,
            street: address.street,
            landmark: address.landmark || '',
            type: address.type,
            country: address.country || 'India',
            isDefault: address.isDefault,
            name: formData.name, // Keep existing user data
            email: formData.email
        })
        setEditingAddress(address._id)
        setShowAddForm(true)
    }

    const handleSubmitWithAddress = () => {
        const selectedAddress = addresses.find((addr) => addr._id === selectedAddressId)
        if (!selectedAddress) {
            toast.error('Please select an address')
            return
        }

        // Create submission data with user info and payment method
        const submissionData = {
            // Address data
            pincode: selectedAddress.pincode,
            city: selectedAddress.city,
            state: selectedAddress.state,
            street: selectedAddress.street,
            landmark: selectedAddress.landmark || '',
            country: selectedAddress.country || 'India',
            // User data
            name: formData.name,
            email: formData.email,
            isDefault: selectedAddress.isDefault,
            // Payment method
            paymentMethod: paymentMethod
        }

        onSubmit(submissionData)
    }

    if (profileLoading) {
        return (
            <>
                <SheetHeader className="px-6 py-4 border-b">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onBack}
                            className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft className="w-5 h-5 text-gray-600" />
                        </button>
                        <SheetTitle className="text-left text-xl font-semibold text-gray-900">Loading Addresses...</SheetTitle>
                    </div>
                </SheetHeader>
                <div className="flex-1 flex items-center justify-center p-6">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </>
        )
    }

    useEffect(() => {
        setPaymentMethod('cod')
    }, [])

    return (
        <>
            <SheetHeader className="px-6 py-4 border-b">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>
                    <SheetTitle className="text-left text-xl font-semibold text-gray-900">
                        {showAddForm ? (editingAddress ? 'Edit Address' : 'Add New Address') : 'Select Address'}
                    </SheetTitle>
                </div>
            </SheetHeader>

            <div className="flex-1 overflow-auto p-6">
                {!showAddForm ? (
                    <div className="space-y-6">
                        {/* Contact Information Display */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-gray-700">Name:</span>
                                    <span className="text-sm text-gray-900">{formData.name}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-gray-700">Email:</span>
                                    <span className="text-sm text-gray-900">{formData.email}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method Selection */}
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <label
                                    className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-gray-300'
                                        }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="cod"
                                        checked={paymentMethod === 'cod'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="mr-2"
                                    />
                                    <div className="flex items-center">
                                        <IndianRupeeIcon className="h-4 w-4 text-green-600 mr-2" />
                                        <span className="font-medium text-sm">COD</span>
                                    </div>
                                </label>
                                <label
                                    className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${paymentMethod === 'razorpay' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                                        }`}>
                                    <input
                                        type="radio"
                                        name="paymentMethod"
                                        value="razorpay"
                                        checked={paymentMethod === 'razorpay'}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="mr-2"
                                    />
                                    <div className="flex items-center">
                                        <CreditCard className="h-4 w-4 text-blue-600 mr-2" />
                                        <span className="font-medium text-sm">Online</span>
                                    </div>
                                </label>


                            </div>
                        </div>

                        {/* Existing Addresses */}
                        {addresses.length > 0 && (
                            <div className="space-y-4">
                                <h3 className="text-lg font-semibold text-gray-900">Select Delivery Address</h3>
                                {addresses.map((address) => (
                                    <div
                                        key={address._id}
                                        onClick={() => setSelectedAddressId(address._id)}
                                        className={`relative border rounded-lg p-4 cursor-pointer transition-all ${selectedAddressId === address._id
                                            ? 'border-primary border-2 bg-primary/5'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}>
                                        {selectedAddressId === address._id && (
                                            <div className="absolute top-3 right-3 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                                                <Check className="w-3 h-3 text-white" />
                                            </div>
                                        )}

                                        <div className="flex items-start space-x-3">
                                            <MapPin className="h-5 w-5 text-gray-400 mt-1" />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                                                        {address.type}
                                                    </span>
                                                    {address.isDefault && (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary text-white">
                                                            Default
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="font-medium text-gray-900 mb-1">{address.street}</p>
                                                <p className="text-sm text-gray-600">
                                                    {address.city}, {address.state} - {address.pincode}
                                                </p>
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    handleEditAddress(address)
                                                }}
                                                className="shrink-0">
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add New Address Button */}
                        <div className="text-center">
                            <Button
                                onClick={() => setShowAddForm(true)}
                                variant="outline"
                                className="w-full border-dashed border-2 border-gray-300 py-8">
                                <Plus className="h-5 w-5 mr-2" />
                                Add New Address
                            </Button>
                        </div>
                    </div>
                ) : (
                    /* Add/Edit Address Form */
                    <div className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Address Type*</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={(e) => handleInputChange('type', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
                                    <option value="home">Home</option>
                                    <option value="work">Work</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Input
                                        placeholder="Pincode*"
                                        value={formData.pincode}
                                        onChange={(e) => {
                                            // Allow only numbers and limit to 6 digits
                                            const value = e.target.value.replace(/\D/g, '').slice(0, 6)
                                            handleInputChange('pincode', value)
                                        }}
                                        className={errors.pincode ? 'border-red-500' : ''}
                                        maxLength={6}
                                    />
                                    {errors.pincode && <p className="text-red-500 text-xs mt-1">{errors.pincode}</p>}
                                </div>
                                <div>
                                    <Input
                                        placeholder="City*"
                                        value={formData.city}
                                        onChange={(e) => handleInputChange('city', e.target.value)}
                                        className={errors.city ? 'border-red-500' : ''}
                                    />
                                    {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city}</p>}
                                </div>
                            </div>

                            <div>
                                <select
                                    value={formData.state}
                                    onChange={(e) => handleInputChange('state', e.target.value)}
                                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent ${errors.state ? 'border-red-500' : 'border-gray-300'
                                        }`}>
                                    <option value="">Select State*</option>
                                    {[
                                    'Andhra Pradesh',
                                    'Arunachal Pradesh',
                                    'Assam',
                                    'Bihar',
                                    'Chhattisgarh',
                                    'Goa',
                                    'Gujarat',
                                    'Haryana',
                                    'Himachal Pradesh',
                                    'Jharkhand',
                                    'Karnataka',
                                    'Kerala',
                                    'Madhya Pradesh',
                                    'Maharashtra',
                                    'Manipur',
                                    'Meghalaya',
                                    'Mizoram',
                                    'Nagaland',
                                    'Odisha',
                                    'Punjab',
                                    'Rajasthan',
                                    'Sikkim',
                                    'Tamil Nadu',
                                    'Telangana',
                                    'Tripura',
                                    'Uttar Pradesh',
                                    'Uttarakhand',
                                    'West Bengal',
                                    'Andaman and Nicobar Islands',
                                    'Chandigarh',
                                    'Dadra and Nagar Haveli and Daman and Diu',
                                    'Delhi',
                                    'Jammu and Kashmir',
                                    'Ladakh',
                                    'Lakshadweep',
                                    'Puducherry',
                                    ].map((state) => (
                                        <option
                                            key={state}
                                            value={state}>
                                            {state}
                                        </option>
                                    ))}
                                </select>
                                {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state}</p>}
                            </div>

                            <div>
                                <textarea
                                    placeholder="Street Address*"
                                    value={formData.street}
                                    onChange={(e) => handleInputChange('street', e.target.value)}
                                    rows={3}
                                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none ${errors.street ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                />
                                {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street}</p>}
                            </div>
                            <div>
                                <Input
                                    placeholder="Landmark*"
                                    value={formData.landmark}
                                    onChange={(e) => handleInputChange('landmark', e.target.value)}
                                    className={`w-full ${errors.landmark ? 'border-red-500' : ''}`}
                                />
                                {errors.landmark && <p className="text-red-500 text-xs mt-1">{errors.landmark}</p>}
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-gray-900 font-medium">Set as default address</span>
                                <Switch
                                    checked={formData.isDefault}
                                    onCheckedChange={(checked) => handleInputChange('isDefault', checked)}
                                    className="data-[state=checked]:bg-primary"
                                />
                            </div>
                        </div>

                        <div className="flex space-x-4">
                            <Button
                                variant="outline"
                                onClick={resetForm}
                                className="flex-1"
                                disabled={addAddressMutation.isPending || updateAddressMutation.isPending}>
                                Cancel
                            </Button>
                            <Button
                                onClick={editingAddress ? handleUpdateAddress : handleAddAddress}
                                className="flex-1 bg-primary hover:bg-primary/90 text-white"
                                disabled={addAddressMutation.isPending || updateAddressMutation.isPending}>
                                {addAddressMutation.isPending || updateAddressMutation.isPending ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        {editingAddress ? 'Updating...' : 'Adding...'}
                                    </>
                                ) : editingAddress ? (
                                    'Update Address'
                                ) : (
                                    'Add Address'
                                )}
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {!showAddForm && (
                <div className="border-t bg-white p-6">
                    <Button
                        onClick={handleSubmitWithAddress}
                        disabled={!selectedAddressId}
                        className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-lg font-medium text-md">
                        {paymentMethod === 'cod' ? (
                            <>
                                <IndianRupeeIcon className="h-4 w-4 mr-2" />
                                PLACE ORDER
                            </>
                        ) : (
                            <>
                                <CreditCard className="h-4 w-4 mr-2" />
                                PAY NOW
                            </>
                        )}
                    </Button>
                </div>
            )}
        </>
    )
}

export default AddressSelection
