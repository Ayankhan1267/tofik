'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, MapPin } from 'lucide-react'

const MyAddressesPage = () => {
    const [addresses, setAddresses] = useState([])
    const [showAddForm, setShowAddForm] = useState(false)
    const [newAddress, setNewAddress] = useState({
        pincode: '',
        city: '',
        state: '',
        streetAddress: ''
    })

    const handleInputChange = (e) => {
        setNewAddress({
            ...newAddress,
            [e.target.name]: e.target.value
        })
    }

    const handleAddAddress = () => {
        if (newAddress.pincode && newAddress.city && newAddress.state && newAddress.streetAddress) {
            setAddresses([...addresses, { ...newAddress, id: Date.now() }])
            setNewAddress({ pincode: '', city: '', state: '', streetAddress: '' })
            setShowAddForm(false)
        }
    }

    return (
        <div>
            {/* Header */}
            <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900">My Addresses</h1>
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="max-w-4xl">
                    {/* Add Address Form */}
                    {showAddForm && (
                        <div className="bg-gray-50 rounded-lg p-6 mb-6 border border-gray-200">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Address</h3>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Pincode*</label>
                                        <Input
                                            type="text"
                                            name="pincode"
                                            value={newAddress.pincode}
                                            onChange={handleInputChange}
                                            placeholder="Pincode"
                                            className="w-full"
                                        />
                                    </div>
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
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Select a State</label>
                                    <select
                                        name="state"
                                        value={newAddress.state}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent">
                                        <option value="">Select a State</option>
                                        <option value="Delhi">Delhi</option>
                                        <option value="Maharashtra">Maharashtra</option>
                                        <option value="Karnataka">Karnataka</option>
                                        <option value="Tamil Nadu">Tamil Nadu</option>
                                        <option value="Gujarat">Gujarat</option>
                                        <option value="Rajasthan">Rajasthan</option>
                                        {/* Add more states */}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Street Address*</label>
                                    <Input
                                        type="text"
                                        name="streetAddress"
                                        value={newAddress.streetAddress}
                                        onChange={handleInputChange}
                                        placeholder="Street Address"
                                        className="w-full"
                                    />
                                </div>
                                <div className="flex justify-center space-x-4 pt-4">
                                    <Button
                                        variant="outline"
                                        onClick={() => setShowAddForm(false)}
                                        className="px-6">
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleAddAddress}
                                        className="bg-primary hover:bg-primary/90 text-white px-6">
                                        Add Address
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
                                    key={address.id}
                                    className="bg-white border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start space-x-3">
                                            <MapPin className="h-5 w-5 text-gray-400 mt-1" />
                                            <div>
                                                <p className="font-medium text-gray-900">{address.streetAddress}</p>
                                                <p className="text-sm text-gray-600">
                                                    {address.city}, {address.state} - {address.pincode}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-2">
                                            <Button
                                                variant="outline"
                                                size="sm">
                                                Edit
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="text-red-600 hover:bg-red-50">
                                                Delete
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
                                className="bg-primary hover:bg-primary/90 text-white px-6">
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
        </div>
    )
}

export default MyAddressesPage
