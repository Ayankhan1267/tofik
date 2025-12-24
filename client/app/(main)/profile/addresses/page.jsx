'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, MapPin, Loader2, Edit2, Trash2 } from 'lucide-react'
import useUserStore from '../../../../store/userStore'
import { useGetProfile, useAddAddress, useUpdateAddress, useDeleteAddress } from '../../../../hooks/useAuth'
import { toast } from 'sonner'
import { apiClient } from '@/lib/api'

const MyAddressesPage = () => {
    const { user } = useUserStore()
    const { data: profileData, isLoading: profileLoading, refetch } = useGetProfile()
    const addAddressMutation = useAddAddress()
    const updateAddressMutation = useUpdateAddress()
    const deleteAddressMutation = useDeleteAddress()

    const [addresses, setAddresses] = useState([])
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingAddress, setEditingAddress] = useState(null)
    const [isFetchingPincode, setIsFetchingPincode] = useState(false)
    const [newAddress, setNewAddress] = useState({
        pincode: '',
        city: '',
        state: '',
        street: '',
        landmark: '',
        type: 'home',
        country: 'India',
        isDefault: false
    })

    // Effect to fetch city/state from pincode
    useEffect(() => {
        const fetchPincodeData = async () => {
            if (newAddress.pincode.length === 6) {
                setIsFetchingPincode(true);
                try {
                    const result = await apiClient.get(`/pincode/${newAddress.pincode}`);
                    if (result.success) {
                        const postOffice = result.data[0].PostOffice[0];
                        setNewAddress(prev => ({
                            ...prev,
                            city: postOffice.District,
                            state: postOffice.State
                        }));
                        toast.success('City and State auto-filled.');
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
    }, [newAddress.pincode]);

    console.log(newAddress)

    // Initialize addresses when user data is available
    useEffect(() => {
        const userData = profileData?.data || user
        if (userData?.addresses) {
            setAddresses(userData.addresses)
        }
    }, [profileData, user])

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target
        setNewAddress({
            ...newAddress,
            [name]: type === 'checkbox' ? checked : value
        })
    }

    const resetAddressForm = () => {
        setNewAddress({
            pincode: '',
            city: '',
            state: '',
            street: '',
            landmark: '',
            type: 'home',
            country: 'India',
            isDefault: false
        })
        setShowAddForm(false)
        setEditingAddress(null)
    }

    const handleAddAddress = async () => {
        // Validate required fields
        if (!newAddress.pincode.trim()) {
            toast.error('Pincode required')
            return
        }
        if (!newAddress.city.trim()) {
            toast.error('City required')
            return
        }
        if (!newAddress.state.trim()) {
            toast.error('State required')
            return
        }
        if (!newAddress.street.trim()) {
            toast.error('Street address is required')
            return
        }
        if (!newAddress.landmark.trim()) {
            toast.error('Landmark is required')
            return
        }

        // Validate pincode format (6 digits)
        if (!/^\d{6}$/.test(newAddress.pincode)) {
            toast.error('Pincode must be exactly 6 digits')
            return
        }

        const addressData = {
            type: newAddress.type,
            street: newAddress.street.trim(),
            city: newAddress.city.trim(),
            state: newAddress.state.trim(),
            pincode: newAddress.pincode.trim(),
            landmark: newAddress.landmark.trim(),
            country: newAddress.country,
            isDefault: newAddress.isDefault
        }

        addAddressMutation.mutate(addressData, {
            onSuccess: () => {
                resetAddressForm()
                refetch() // Refresh user data
            }
        })
    }

    const handleEditAddress = (address) => {
        setNewAddress({
            pincode: address.pincode,
            city: address.city,
            state: address.state,
            street: address.street,
            landmark: address.landmark || '',
            type: address.type,
            country: address.country || 'India',
            isDefault: address.isDefault
        })
        setEditingAddress(address._id)
        setShowAddForm(true)
    }

    const handleUpdateAddress = async () => {
        // Same validation as add address
        if (!newAddress.pincode.trim()) {
            toast.error('Pincode required')
            return
        }
        if (!newAddress.city.trim()) {
            toast.error('City required')
            return
        }
        if (!newAddress.state.trim()) {
            toast.error('State required')
            return
        }
        if (!newAddress.street.trim()) {
            toast.error('Street address is required')
            return
        }
        if (!newAddress.landmark.trim()) {
            toast.error('Landmark is required')
            return
        }

        if (!/^\d{6}$/.test(newAddress.pincode)) {
            toast.error('Pincode must be exactly 6 digits')
            return
        }

        const addressData = {
            type: newAddress.type,
            street: newAddress.street.trim(),
            city: newAddress.city.trim(),
            state: newAddress.state.trim(),
            pincode: newAddress.pincode.trim(),
            landmark: newAddress.landmark.trim(),
            country: newAddress.country,
            isDefault: newAddress.isDefault
        }

        updateAddressMutation.mutate(
            { addressId: editingAddress, addressData },
            {
                onSuccess: () => {
                    resetAddressForm()
                    refetch() // Refresh user data
                }
            }
        )
    }

    const handleDeleteAddress = async (addressId) => {
        if (addresses.length <= 1) {
            toast.error('You must have at least one address')
            return
        }

        if (window.confirm('Are you sure you want to delete this address?')) {
            deleteAddressMutation.mutate(addressId, {
                onSuccess: () => {
                    refetch() // Refresh user data
                }
            })
        }
    }

    if (profileLoading) {
        return (
            <div className="p-6 flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
                    <p className="text-gray-600">Loading addresses...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 lg:p-6">
            <div className="max-w-4xl mx-auto">
                {/* Add/Edit Address Form */}
                {showAddForm && (
                    <div className="bg-gray-50 rounded-lg p-4 lg:p-6 mb-6 border border-gray-200">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">{editingAddress ? 'Edit Address' : 'Add New Address'}</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Address Type*</label>
                                    <select
                                        name="type"
                                        value={newAddress.type}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
                                        <option value="home">Home</option>
                                        <option value="work">Work</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Pincode*</label>
                                    <div className="relative">
                                        <Input
                                            type="text"
                                            name="pincode"
                                            value={newAddress.pincode}
                                            onChange={handleInputChange}
                                            placeholder="6-digit pincode"
                                            maxLength={6}
                                            className="w-full"
                                        />
                                        {isFetchingPincode && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 animate-spin text-gray-400" />}
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">City*</label>
                                    <Input
                                        type="text"
                                        name="city"
                                        value={newAddress.city}
                                        onChange={handleInputChange}
                                        placeholder="City"
                                        className="w-full"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">State*</label>
                                    <select
                                        name="state"
                                        value={newAddress.state}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
                                        <option value="">Select a State</option>
                                        <option value="Andhra Pradesh">Andhra Pradesh</option>
                                        <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                                        <option value="Assam">Assam</option>
                                        <option value="Bihar">Bihar</option>
                                        <option value="Chhattisgarh">Chhattisgarh</option>
                                        <option value="Delhi">Delhi</option>
                                        <option value="Goa">Goa</option>
                                        <option value="Gujarat">Gujarat</option>
                                        <option value="Haryana">Haryana</option>
                                        <option value="Himachal Pradesh">Himachal Pradesh</option>
                                        <option value="Karnataka">Karnataka</option>
                                        <option value="Kerala">Kerala</option>
                                        <option value="Madhya Pradesh">Madhya Pradesh</option>
                                        <option value="Maharashtra">Maharashtra</option>
                                        <option value="Manipur">Manipur</option>
                                        <option value="Meghalaya">Meghalaya</option>
                                        <option value="Mizoram">Mizoram</option>
                                        <option value="Nagaland">Nagaland</option>
                                        <option value="Odisha">Odisha</option>
                                        <option value="Punjab">Punjab</option>
                                        <option value="Rajasthan">Rajasthan</option>
                                        <option value="Sikkim">Sikkim</option>
                                        <option value="Tamil Nadu">Tamil Nadu</option>
                                        <option value="Telangana">Telangana</option>
                                        <option value="Tripura">Tripura</option>
                                        <option value="Uttar Pradesh">Uttar Pradesh</option>
                                        <option value="Uttarakhand">Uttarakhand</option>
                                        <option value="West Bengal">West Bengal</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Street Address*</label>
                                <Input
                                    type="text"
                                    name="street"
                                    value={newAddress.street}
                                    onChange={handleInputChange}
                                    placeholder="Street Address, House/Building Number"
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Landmark*</label>
                                <Input
                                    type="text"
                                    name="landmark"
                                    value={newAddress.landmark}
                                    onChange={handleInputChange}
                                    placeholder="Nearby landmark"
                                    className="w-full"
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <input
                                    type="checkbox"
                                    name="isDefault"
                                    checked={newAddress.isDefault}
                                    onChange={handleInputChange}
                                    className="w-4 h-4 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                                />
                                <label className="text-sm font-medium text-gray-700">Set as default address</label>
                            </div>
                            <div className="flex flex-col lg:flex-row justify-center space-y-3 lg:space-y-0 lg:space-x-4 pt-4">
                                <Button
                                    variant="outline"
                                    onClick={resetAddressForm}
                                    className="px-6 w-full lg:w-auto"
                                    disabled={addAddressMutation.isPending || updateAddressMutation.isPending}>
                                    Cancel
                                </Button>
                                <Button
                                    onClick={editingAddress ? handleUpdateAddress : handleAddAddress}
                                    className="bg-primary hover:bg-primary/90 text-white px-6 w-full lg:w-auto"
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
                    </div>
                )}

                {/* Existing Addresses */}
                {addresses.length > 0 && (
                    <div className="space-y-4 mb-6">
                        {addresses.map((address) => (
                            <div
                                key={address._id}
                                className={`bg-white border rounded-lg p-4 ${address.isDefault ? 'border-primary border-2' : 'border-gray-200'}`}>
                                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                                    <div className="flex items-start space-x-3 mb-4 lg:mb-0">
                                        <MapPin className="h-5 w-5 text-gray-400 mt-1 flex-shrink-0" />
                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-center gap-2 mb-1">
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
                                            <p className="text-sm text-gray-500">{address.country}</p>
                                        </div>
                                    </div>
                                    <div className="flex space-x-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEditAddress(address)}
                                            disabled={
                                                addAddressMutation.isPending || updateAddressMutation.isPending || deleteAddressMutation.isPending
                                            }
                                            className="flex-1 lg:flex-none">
                                            <Edit2 className="h-4 w-4 mr-1" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDeleteAddress(address._id)}
                                            className="text-red-600 hover:bg-red-50 flex-1 lg:flex-none"
                                            disabled={addresses.length <= 1 || deleteAddressMutation.isPending}>
                                            {deleteAddressMutation.isPending ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <>
                                                    <Trash2 className="h-4 w-4 mr-1" />
                                                    Delete
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Add Address Button */}
                {!showAddForm && (
                    <div className="text-center">
                        <Button
                            onClick={() => setShowAddForm(true)}
                            className="bg-primary hover:bg-primary/90 text-white px-6 w-full lg:w-auto"
                            disabled={addAddressMutation.isPending || updateAddressMutation.isPending || deleteAddressMutation.isPending}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Address
                        </Button>
                        {addresses.length === 0 && (
                            <div className="mt-8">
                                <div className="text-gray-400 mb-4">
                                    <MapPin className="mx-auto h-12 w-12" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No addresses found</h3>
                                <p className="text-gray-600">Add your first address to get started.</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Additional Info */}
                <div className="mt-8 text-center text-sm text-gray-500">
                    <p>The following addresses can be used on the checkout page.</p>
                </div>
            </div>
        </div>
    )
}

export default MyAddressesPage

