'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Bell, Package, Heart, Calendar, ShoppingCart } from 'lucide-react'

const UpdateReminderPage = () => {
    const [reminders, setReminders] = useState({
        orderUpdates: true,
        productRecommendations: false,
        skinRoutineReminders: true,
        appointmentReminders: true,
        cartReminders: false,
        promotionalOffers: false,
        stockNotifications: true
    })

    const handleReminderToggle = (reminderType) => {
        setReminders((prev) => ({
            ...prev,
            [reminderType]: !prev[reminderType]
        }))
    }

    const reminderItems = [
        {
            id: 'orderUpdates',
            title: 'Order Updates',
            description: 'Get notified about your order status, shipping updates, and delivery confirmations.',
            icon: Package,
            iconColor: 'text-blue-500'
        },
        {
            id: 'productRecommendations',
            title: 'Product Recommendations',
            description: 'Receive personalized product suggestions based on your skin profile and preferences.',
            icon: Heart,
            iconColor: 'text-pink-500'
        },
        {
            id: 'skinRoutineReminders',
            title: 'Skin Routine Reminders',
            description: 'Daily reminders for your morning, evening, and night skincare routines.',
            icon: Bell,
            iconColor: 'text-green-500'
        },
        {
            id: 'appointmentReminders',
            title: 'Appointment Reminders',
            description: 'Notifications for upcoming consultations with skin stylists and dermatologists.',
            icon: Calendar,
            iconColor: 'text-purple-500'
        },
        {
            id: 'cartReminders',
            title: 'Cart Reminders',
            description: 'Reminders about items left in your cart and limited-time offers.',
            icon: ShoppingCart,
            iconColor: 'text-orange-500'
        },
        {
            id: 'promotionalOffers',
            title: 'Promotional Offers',
            description: 'Updates about sales, discounts, and special promotional campaigns.',
            icon: Bell,
            iconColor: 'text-red-500'
        },
        {
            id: 'stockNotifications',
            title: 'Stock Notifications',
            description: 'Alerts when out-of-stock products you want are back in inventory.',
            icon: Package,
            iconColor: 'text-[#D4F2F4]0'
        }
    ]

    const handleSaveSettings = () => {
        // Handle saving reminder settings
        console.log('Saving reminder settings:', reminders)
        // Show success message or perform API call
    }

    return (
        <div>
            {/* Header */}
            <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900">Update Reminder</h1>
                <p className="text-sm text-gray-600 mt-1">Manage your notification preferences</p>
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="max-w-4xl">
                    {/* Reminder Settings */}
                    <div className="space-y-6">
                        {reminderItems.map((item) => {
                            const Icon = item.icon
                            return (
                                <div
                                    key={item.id}
                                    className="bg-white border border-gray-200 rounded-lg p-6">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start space-x-4">
                                            <div className={`p-2 rounded-lg bg-gray-50`}>
                                                <Icon className={`h-6 w-6 ${item.iconColor}`} />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="text-lg font-medium text-gray-900">{item.title}</h3>
                                                <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={reminders[item.id]}
                                            onCheckedChange={() => handleReminderToggle(item.id)}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Save Button */}
                    <div className="mt-8 flex justify-center">
                        <Button
                            onClick={handleSaveSettings}
                            className="bg-primary hover:bg-primary/90 text-white px-8 py-2">
                            Save Preferences
                        </Button>
                    </div>

                    {/* Additional Info */}
                    <div className="mt-8 bg-[#D4F2F4] rounded-lg p-4 border border-teal-200">
                        <div className="flex items-start space-x-3">
                            <Bell className="h-5 w-5 text-teal-600 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-medium text-teal-900">About Notifications</h4>
                                <p className="text-sm text-teal-700 mt-1">
                                    You can change these settings anytime. Important account and security notifications will always be sent regardless
                                    of your preferences.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default UpdateReminderPage
