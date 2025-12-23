'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Dialog, DialogContent, DialogClose, DialogTrigger, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { ArrowLeft } from 'lucide-react'
import { useLogin, useVerifyOtp } from '../../hooks/useAuth'

const LoginModal = ({ isOpen, onClose, onLogin }) => {
    const [step, setStep] = useState('phone') // 'phone' or 'otp'
    const [phoneNumber, setPhoneNumber] = useState('')
    const [otp, setOtp] = useState('')
    const [receivedOtp, setReceivedOtp] = useState('') // Store received OTP for development
    const [notifyUpdates, setNotifyUpdates] = useState(false)

    const loginMutation = useLogin()
    const verifyOtpMutation = useVerifyOtp()

    const handlePhoneSubmit = async (e) => {
        e.preventDefault()
        if (!phoneNumber || phoneNumber.length < 10) {
            return
        }

        const formattedPhone = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`

        loginMutation.mutate(formattedPhone, {
            onSuccess: (data) => {
                setStep('otp')
                // Store received OTP for development display
                if (data?.data?.otp) {
                    setReceivedOtp(data.data.otp)
                }
            }
        })
    }

    const handleResendOtp = () => {
        const formattedPhone = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`
        loginMutation.mutate(formattedPhone, {
            onSuccess: (data) => {
                // Update received OTP for development display
                if (data?.data?.otp) {
                    setReceivedOtp(data.data.otp)
                }
                // Optional: show a toast message indicating OTP resent
                // toast.success('OTP has been resent!');
            }
        })
    }

    const handleOtpSubmit = async (e) => {
        e.preventDefault()
        if (otp.length !== 6) {
            return
        }

        const formattedPhone = phoneNumber.startsWith('+91') ? phoneNumber : `+91${phoneNumber}`

        verifyOtpMutation.mutate(
            { phoneNumber: formattedPhone, otp },
            {
                onSuccess: (data) => {
                    // Call onLogin callback to update header state
                    onLogin({
                        phone: phoneNumber,
                        notifyUpdates,
                        user: data.data
                    })

                    // Reset form and close modal
                    handleClose()
                }
            }
        )
    }

    const handleClose = () => {
        setStep('phone')
        setPhoneNumber('')
        setOtp('')
        setReceivedOtp('')
        setNotifyUpdates(false)
        onClose()
    }

    const handleBack = () => {
        setStep('phone')
        setOtp('')
        setReceivedOtp('')
    }

    return (
        <Dialog
            open={isOpen}
            onOpenChange={handleClose}>
            <DialogContent
                className="bg-primary p-0 overflow-hidden border-0 shadow-none 
                          w-[95vw] sm:w-[85vw] md:w-[75vw] lg:w-[70vw] xl:w-[65vw] 
                          h-[40vh] md:h-[85vh] lg:h-[80vh] 
                          max-w-6xl max-h-225 min-h-150"
                showCloseButton={false}>
                {/* Custom Close Button */}
                <button
                    onClick={handleClose}
                    className="bg-white absolute cursor-pointer top-2 right-2 sm:top-4 sm:right-4 z-40 
                              p-1.5 sm:p-2 text-gray-500 hover:text-gray-700 transition-colors 
                              rounded-full shadow-md">
                    <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>

                <div className="flex flex-col md:flex-row h-full rounded-lg md:rounded-2xl overflow-hidden shadow-2xl">
                    {/* Left Side - Form Container */}

                    <div
                        className="absolute bottom-0 left-0 w-40 h-40 sm:w-60 sm:h-60 md:w-80 md:h-80 opacity-10 md:opacity-20"
                        style={{
                            backgroundImage: "url('/login-bg.png')",
                            backgroundSize: 'cover',
                            backgroundPosition: 'bottom-left',
                            backgroundRepeat: 'no-repeat',
                            transform: 'rotate(180deg)'
                        }}
                    />
                    <div
                        className="flex-1 bg-white relative order-2 md:order-1 
                                  md:m-4 lg:m-8 xl:m-16 rounded-none md:rounded-2xl 
                                  p-4 sm:p-6 md:p-8 lg:p-12 
                                  flex flex-col justify-center min-h-0">
                        {/* Background leaves pattern - subtle */}

                        <DialogHeader>
                            <DialogTitle></DialogTitle>
                        </DialogHeader>

                        <div className="relative z-10 max-w-xs sm:max-w-sm mx-auto w-full">
                            {/* Back button for OTP step */}
                            {step === 'otp' && (
                                <Button
                                    variant="link"
                                    onClick={handleBack}
                                    className="cursor-pointer items-center gap-2 text-gray-600 hover:text-gray-800 
                                              mb-4 md:mb-6 transition-colors text-sm md:text-base">
                                    <ArrowLeft className="w-3 h-3 md:w-4 md:h-4" />
                                    Back
                                </Button>
                            )}

                            {step === 'phone' ? (
                                <form
                                    onSubmit={handlePhoneSubmit}
                                    className="space-y-4 sm:space-y-6 md:space-y-8">
                                    <div className="text-center">
                                        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Login/Signup</h2>
                                    </div>

                                    <div className="space-y-3 sm:space-y-4">
                                        <Input
                                            type="tel"
                                            placeholder="Enter Mobile Number"
                                            value={phoneNumber}
                                            onChange={(e) => setPhoneNumber(e.target.value)}
                                            className="h-10 sm:h-11 text-sm sm:text-base rounded-lg border-gray-300 focus:border-primary"
                                            maxLength={10}
                                            required
                                        />

                                        <div className="flex items-start space-x-2 sm:space-x-3">
                                            <input
                                                type="checkbox"
                                                id="notify-updates"
                                                checked={notifyUpdates}
                                                onChange={(e) => setNotifyUpdates(e.target.checked)}
                                                className="w-3 h-3 sm:w-4 sm:h-4 mt-0.5 text-primary bg-gray-100 border-gray-300 rounded focus:ring-primary focus:ring-2"
                                            />
                                            <label
                                                htmlFor="notify-updates"
                                                className="text-gray-700 text-xs sm:text-sm leading-tight">
                                                Notify me for any updates & offers
                                            </label>
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={!phoneNumber || phoneNumber.length < 10 || loginMutation.isPending}
                                            className="w-full h-10 sm:h-11 text-sm sm:text-base font-medium rounded-lg 
                                                      bg-primary hover:bg-primary/90 disabled:opacity-50">
                                            {loginMutation.isPending ? 'Sending OTP...' : 'Submit'}
                                        </Button>
                                    </div>

                                    <div className="text-center text-xs sm:text-sm text-gray-600 px-2">
                                        <span>I accept that I have read & understood </span>
                                        <a
                                            href="#"
                                            className="text-primary hover:underline">
                                            Gokwik's Privacy Policy and T&Cs
                                        </a>
                                    </div>
                                </form>
                            ) : (
                                <form
                                    onSubmit={handleOtpSubmit}
                                    className="space-y-4 sm:space-y-5">
                                    <div className="text-center">
                                        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">Verify OTP</h2>
                                        <p className="text-gray-600 text-xs sm:text-sm px-2">Enter the 6-digit code sent to {phoneNumber}</p>
                                    </div>

                                    <div className="space-y-4 sm:space-y-5">
                                        <div className="flex justify-center">
                                            <InputOTP
                                                maxLength={6}
                                                value={otp}
                                                onChange={setOtp}
                                                className="gap-1 sm:gap-2">
                                                <InputOTPGroup>
                                                    <InputOTPSlot
                                                        index={0}
                                                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-sm sm:text-base"
                                                    />
                                                    <InputOTPSlot
                                                        index={1}
                                                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-sm sm:text-base"
                                                    />
                                                    <InputOTPSlot
                                                        index={2}
                                                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-sm sm:text-base"
                                                    />
                                                    <InputOTPSlot
                                                        index={3}
                                                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-sm sm:text-base"
                                                    />
                                                    <InputOTPSlot
                                                        index={4}
                                                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-sm sm:text-base"
                                                    />
                                                    <InputOTPSlot
                                                        index={5}
                                                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-sm sm:text-base"
                                                    />
                                                </InputOTPGroup>
                                            </InputOTP>
                                        </div>

                                        <Button
                                            type="submit"
                                            disabled={otp.length !== 6 || verifyOtpMutation.isPending}
                                            className="w-full h-10 sm:h-11 text-sm sm:text-base font-medium rounded-lg 
                                                      bg-primary hover:bg-primary/90 disabled:opacity-50">
                                            {verifyOtpMutation.isPending ? 'Verifying...' : 'Verify OTP'}
                                        </Button>

                                        {/* Development OTP Display */}
                                        {/*} {receivedOtp && (
                                            <div className="text-center p-3 bg-gray-50 border border-gray-200 rounded-lg">
                                                <p className="text-xs text-gray-500 mb-1">Development Only</p>
                                                <p className="text-sm font-mono text-gray-700">
                                                    Received OTP: <span className="font-bold text-primary">{receivedOtp}</span>
                                                </p>
                                            </div>
                                        )} */}

                                        <div className="text-center">
                                            <button
                                                type="button"
                                                className="text-primary hover:underline text-xs sm:text-sm"
                                                onClick={handleResendOtp}
                                                disabled={loginMutation.isPending}>
                                                Didn't receive OTP? Resend
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Right Side - Image Container */}
                    <div className="hidden md:flex flex-1 bg-primary relative overflow-hidden order-1 md:order-2 ">
                        {/* White Logo - Top Right */}
                        <div className="absolute top-2 right-2 sm:top-4 sm:right-4 md:top-6 md:right-6 z-20">
                            <Image
                                src="/images/white-logo.png"
                                alt="Rabt Naturals Logo"
                                width={80}
                                height={80}
                                className="object-contain sm:w-24 sm:h-24 md:w-32 md:h-32 lg:w-36 lg:h-36 xl:w-40 xl:h-40"
                                priority
                            />
                        </div>

                        {/* Girl Image - Full area */}
                        <div className="absolute inset-0 flex items-end justify-center">
                            <div className="relative w-full h-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg">
                                <Image
                                    src="/login-girl.png"
                                    alt="Girl"
                                    fill
                                    className="object-contain object-bottom"
                                    priority
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default LoginModal

