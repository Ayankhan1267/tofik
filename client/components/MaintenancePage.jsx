'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { Clock, Wrench, Mail, Phone } from 'lucide-react'
import { motion } from 'framer-motion'

export default function MaintenancePage() {
    const [currentTime, setCurrentTime] = useState('')

    useEffect(() => {
        const updateTime = () => {
            const now = new Date()
            setCurrentTime(now.toLocaleTimeString())
        }

        updateTime()
        const interval = setInterval(updateTime, 1000)

        return () => clearInterval(interval)
    }, [])

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                duration: 0.6,
                staggerChildren: 0.2
            }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.5 }
        }
    }

    const iconVariants = {
        initial: { rotate: 0 },
        animate: {
            rotate: 360,
            transition: {
                duration: 2,
                repeat: Infinity,
                ease: "linear"
            }
        }
    }

    return (
        <div className="h-screen bg-gradient-to-br from-brand-teal-50 via-white to-brand-teal-100 flex items-center justify-center p-4 overflow-hidden">
            <motion.div
                className="max-w-4xl w-full text-center"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
            >
                {/* Logo */}
                <motion.div
                    className="flex justify-center mb-6"
                    variants={itemVariants}
                >
                    <div className="relative w-20 h-20 md:w-24 md:h-24">
                        <Image
                            src="/images/logo.png"
                            alt="Rabt Naturals"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                </motion.div>

                {/* Main Content */}
                <motion.div
                    className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-2xl p-6 md:p-8 border border-brand-teal-100"
                    variants={itemVariants}
                >
                    {/* Maintenance Icon */}
                    <motion.div
                        className="inline-flex items-center justify-center w-16 h-16 bg-brand-teal-100 rounded-full mb-4"
                        variants={iconVariants}
                        initial="initial"
                        animate="animate"
                    >
                        <Wrench className="w-8 h-8 text-[#0197a6]" />
                    </motion.div>

                    {/* Title */}
                    <motion.h1
                        className="text-2xl md:text-3xl font-bold text-gray-900 mb-3"
                        variants={itemVariants}
                    >
                        We'll Be Back Soon!
                    </motion.h1>

                    {/* Subtitle */}
                    <motion.p
                        className="text-base md:text-lg text-gray-600 mb-6 leading-relaxed"
                        variants={itemVariants}
                    >
                        We're currently performing scheduled maintenance to enhance your shopping experience.
                    </motion.p>

                    {/* Current Time */}
                    <motion.div
                        className="inline-flex items-center bg-gray-100 rounded-full px-4 py-2 mb-6"
                        variants={itemVariants}
                    >
                        <Clock className="w-4 h-4 text-gray-500 mr-2" />
                        <span className="text-sm font-medium text-gray-700">
                            {currentTime}
                        </span>
                    </motion.div>

                    {/* Contact Info */}
                    <motion.div variants={itemVariants}>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Need Immediate Assistance?
                        </h3>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <motion.a
                                href="mailto:support@rabtnaturals.in"
                                className="inline-flex items-center px-5 py-2.5 bg-[#0197a6] text-white rounded-xl hover:bg-[#017a86] transition-colors duration-200 shadow-lg hover:shadow-xl text-sm"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Mail className="w-4 h-4 mr-2" />
                                support@rabtnaturals.in
                            </motion.a>
                            <motion.a
                                href="tel:+917400070126"
                                className="inline-flex items-center px-5 py-2.5 bg-white text-[#0197a6] border-2 border-[#0197a6] rounded-xl hover:bg-[#0197a6] hover:text-white transition-colors duration-200 text-sm"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Phone className="w-4 h-4 mr-2" />
                                +91-74000701267
                            </motion.a>
                        </div>
                    </motion.div>
                </motion.div>

                {/* Footer Message */}
                <motion.p
                    className="text-sm text-gray-500 mt-4"
                    variants={itemVariants}
                >
                    Thank you for choosing Rabt Naturals - Your trusted partner in natural skincare
                </motion.p>
            </motion.div>
        </div>
    )
}