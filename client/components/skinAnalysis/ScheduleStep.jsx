'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useCreateConsultation } from '@/hooks/useConsultations'
import { toast } from 'sonner'

const ScheduleStep = ({ onNext, onBack, formData }) => {
    const [selectedDate, setSelectedDate] = useState(formData.selectedDate || null)
    const [selectedTime, setSelectedTime] = useState(formData.selectedTime || '10:30') // Store in 24hr format internally for simplicity

    const createConsultationMutation = useCreateConsultation();

    const generateNext7Days = () => {
        const days = []
        const today = new Date()
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

        for (let i = 0; i < 7; i++) {
            const date = new Date(today)
            date.setDate(today.getDate() + 1 + i) // Start from tomorrow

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

    useEffect(() => {
        // Set initial date to the first available date if not already set
        if (!selectedDate && dates.length > 0) {
            setSelectedDate(dates[0].fullDate);
        }
    }, [selectedDate, dates]);

    const timeSlots = [
            '10:00', '10:30', '11:00', '11:30', '12:00', '12:30',
            '13:00', '13:30', '15:00', '15:30', '16:00', '16:30',
            '17:00', '17:30', '18:00', '18:30', '19:00'
        ]
    const formatTimeForDisplay = (time) => {
        const [hours, minutes] = time.split(':');
        const h = parseInt(hours);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const displayHour = h % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    const handleNext = async () => {
        if (!selectedDate || !selectedTime) {
            toast.error('Please select both date and time');
            return
        }
        
        const dateForApi = new Date(selectedDate);
        dateForApi.setUTCHours(0, 0, 0, 0);

        const { selectedDate: _, selectedTime: __, ...restFormData } = formData;

        const payloadAge = parseInt(restFormData.age);
        if (isNaN(payloadAge)) {
            toast.error('Age must be a valid number.');
            return;
        }

        const finalPayload = {
            ...restFormData,
            age: payloadAge, // Convert age to number
            scheduledDate: dateForApi.toISOString(), 
            scheduledTime: selectedTime 
        };

        // If firstName and lastName exist, generate fullName for the API
        if (finalPayload.firstName && finalPayload.lastName) {
             finalPayload.fullName = `${finalPayload.firstName} ${finalPayload.lastName}`
        } else {
             // Ensure fullName is not sent if firstName/lastName are missing
             delete finalPayload.fullName;
        }


        try {
            await createConsultationMutation.mutateAsync(finalPayload);
            toast.success('Consultation booked successfully!');
            onNext(); // Move to the success step
        } catch (error) {
            // Error is already handled by the hook's onError which shows a toast
            console.error("Failed to create consultation:", error);
        }
    }

    return (
        <div className="min-h-full bg-white px-6 py-8">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-4xl font-semibold text-center mb-12">
                    Select the Date & Time for
                    <br />
                    Consultation
                </h1>

                <div className="space-y-8 bg-gray-50 md:p-8 p-2 rounded-lg border border-gray-200 ">
                    {/* Date Selection */}
                    <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-6 text-left">What date works best?</h3>
                        <div className="bg-gray-50 p-2 md:p-4 rounded-xl border">
                            <div className="grid grid-cols-7 max-md:grid-cols-3 gap-2">
                                {dates.map((date, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedDate(date.fullDate)}
                                        className={`text-center p-3 rounded-lg transition-colors ${
                                            selectedDate?.getDate() === date.date && selectedDate?.getMonth() === date.fullDate.getMonth()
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
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 ">
                            {timeSlots.map((time, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedTime(time)}
                                    className={`py-3 px-4 rounded-lg text-sm font-medium transition-colors ${
                                        selectedTime === time
                                            ? 'bg-primary text-white'
                                            : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                                    }`}>
                                    {formatTimeForDisplay(time)}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-12">
                    <Button
                        variant="link"
                        onClick={onBack}
                        className="text-gray-900 font-medium">
                        <ArrowLeft className="w-4 h-4 text-gray-900 mr-2" />
                        Back
                    </Button>
                    <Button
                        onClick={handleNext}
                        disabled={createConsultationMutation.isPending}
                        className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium text-lg">
                        {createConsultationMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {createConsultationMutation.isPending ? 'Submitting...' : 'Submit & Book'}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default ScheduleStep
