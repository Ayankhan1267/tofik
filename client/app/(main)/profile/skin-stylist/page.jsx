'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, Video } from 'lucide-react'

const SkinStylistPage = () => {
    const [activeTab, setActiveTab] = useState('upcoming')

    const upcomingAppointments = [
        {
            id: 1,
            doctorName: 'Dr. Anil Singh',
            specialization: 'Skin Stylist',
            experience: 'Exp: 6 years +',
            date: '21-06-2025',
            time: '4:00pm onwards',
            image: '/images/avatar.png'
        }
    ]

    const completedAppointments = [
        {
            id: 1,
            doctorName: 'Dr. Anil Singh',
            specialization: 'Skin Stylist',
            experience: 'Exp: 6 years +',
            date: '20-06-2025',
            time: '4:00pm',
            image: '/images/avatar.png'
        }
    ]

    const TabButton = ({ isActive, onClick, children }) => (
        <button
            onClick={onClick}
            className={`flex-1 py-3 px-4 text-sm font-medium rounded-lg transition-colors duration-200 ${
                isActive ? 'bg-[#D4F2F4] text-teal-800 border border-teal-200' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}>
            {children}
        </button>
    )

    return (
        <div>
            {/* Header */}
            <div className="bg-[#D4F2F4] px-6 py-4 border-b border-gray-200">
                <h1 className="text-xl font-semibold text-gray-900">Skin Stylist</h1>
            </div>

            {/* Content */}
            <div className="p-6">
                {/* Custom Tabs */}
                <div className="mb-6">
                    <div className="flex space-x-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
                        <TabButton
                            isActive={activeTab === 'upcoming'}
                            onClick={() => setActiveTab('upcoming')}>
                            Upcoming
                        </TabButton>
                        <TabButton
                            isActive={activeTab === 'completed'}
                            onClick={() => setActiveTab('completed')}>
                            Completed
                        </TabButton>
                    </div>
                </div>

                {/* Tab Content */}
                {activeTab === 'upcoming' && (
                    <div>
                        {upcomingAppointments.length > 0 ? (
                            <div className="space-y-4">
                                {upcomingAppointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow duration-200">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start space-x-4">
                                                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
                                                    <Image
                                                        src={appointment.image}
                                                        alt={appointment.doctorName}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 text-lg">{appointment.doctorName}</h3>
                                                    <p className="text-sm text-gray-600">{appointment.specialization}</p>
                                                    <p className="text-sm text-gray-600">{appointment.experience}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-end flex-col gap-2">
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-600">Date: {appointment.date}</p>
                                                    <p className="text-sm text-gray-600">Time: {appointment.time}</p>
                                                </div>

                                                <div className="flex space-x-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-red-600 border-red-300 hover:bg-red-50">
                                                        Reschedule
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        className="bg-primary hover:bg-primary/90 text-white">
                                                        <Video className="h-4 w-4 mr-2" />
                                                        Start now
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                                <div className="text-gray-400 mb-4">
                                    <Calendar className="mx-auto h-12 w-12" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming appointments</h3>
                                <p className="text-gray-600">Book a consultation with our skin experts.</p>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'completed' && (
                    <div>
                        {completedAppointments.length > 0 ? (
                            <div className="space-y-4">
                                {completedAppointments.map((appointment) => (
                                    <div
                                        key={appointment.id}
                                        className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow duration-200">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start space-x-4">
                                                <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100">
                                                    <Image
                                                        src={appointment.image}
                                                        alt={appointment.doctorName}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-gray-900 text-lg">{appointment.doctorName}</h3>
                                                    <p className="text-sm text-gray-600">{appointment.specialization}</p>
                                                    <p className="text-sm text-gray-600">{appointment.experience}</p>
                                                </div>
                                            </div>

                                            <div className="flex items-end flex-col gap-2">
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-600">Date: {appointment.date}</p>
                                                    <p className="text-sm text-gray-600">Time: {appointment.time}</p>
                                                </div>

                                                <div className="flex space-x-2">
                                                    <Button
                                                        size="sm"
                                                        className="bg-primary hover:bg-primary/90 text-white">
                                                        Book Again
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16 bg-white rounded-lg border border-gray-200">
                                <div className="text-gray-400 mb-4">
                                    <Calendar className="mx-auto h-12 w-12" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No completed appointments</h3>
                                <p className="text-gray-600">Your completed consultations will appear here.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default SkinStylistPage
