'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

const ScheduleStep = ({ onNext, onBack, formData }) => {
    const [selectedDate, setSelectedDate] = useState(formData.selectedDate || null)
    const [selectedTime, setSelectedTime] = useState(formData.selectedTime || '10:30 AM')

    // Generate next 7 days starting from today
    const generateNext7Days = () => {
        const days = []
        const today = new Date()
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

        for (let i = 0; i < 7; i++) {
            const date = new Date(today)
            date.setDate(today.getDate() + i)

            days.push({
                day: dayNames[date.getDay()],
                date: date.getDate(),
                month: monthNames[date.getMonth()],
                fullDate: date
            })
        }

        return days
    }

    const dates = generateNext7Days()

    // Set default selected date to the second day (Mon in the image)
    useEffect(() => {
        if (!selectedDate && dates.length > 1) {
            setSelectedDate(dates[1])
        }
    }, [])

    const timeSlots = [
        '10:00 AM',
        '10:30 AM',
        '11:00 AM',
        '11:30 AM',
        '12:00 PM',
        '12:30 PM',
        '1:00 PM',
        '1:30 PM',
        '3:00 PM',
        '3:30 PM',
        '4:00 PM',
        '4:30 PM'
    ]

    const handleNext = () => {
        if (!selectedDate || !selectedTime) {
            alert('Please select both date and time')
            return
        }
        onNext({ selectedDate, selectedTime })
    }

    return (
        <div className="min-h-full bg-white px-6 py-8">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-4xl font-semibold text-center mb-12">
                    Select the Date & Time for
                    <br />
                    Consultant
                </h1>

                <div className="space-y-8 bg-gray-50 p-8 rounded-lg border border-gray-200 ">
                    {/* Date Selection */}
                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-6 text-left">What date works best for a call?</h3>
                        <div className="bg-gray-50 p-4 rounded-xl border">
                            <div className="grid grid-cols-7 gap-2">
                                {dates.map((date, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedDate(date)}
                                        className={`text-center p-3 rounded-lg transition-colors ${
                                            selectedDate?.date === date.date && selectedDate?.month === date.month
                                                ? 'bg-primary text-white'
                                                : 'bg-white text-gray-700 hover:bg-gray-100'
                                        }`}>
                                        <div className="text-sm font-medium">{date.day}</div>
                                        <div className="text-lg font-bold">{date.date}</div>
                                        <div className="text-xs">{date.month}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Time Selection */}
                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-6 text-left">What time works?</h3>
                        <div className="grid grid-cols-3 gap-3 ">
                            {timeSlots.map((time, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedTime(time)}
                                    className={`py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                                        selectedTime === time
                                            ? 'bg-primary text-white'
                                            : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                                    }`}>
                                    {time}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Schedule Event Button */}
                    <div className="mt-8">
                        <Button
                            onClick={handleNext}
                            className="w-full bg-primary hover:bg-primary/90 text-white py-4 rounded-lg font-medium text-lg">
                            Schedule Event
                        </Button>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-12">
                    <Button
                        variant="link"
                        onClick={onBack}
                        className="text-gray-900 font-medium">
                        <ArrowLeft className="w-4 h-4 text-gray-900" />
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

export default ScheduleStep
