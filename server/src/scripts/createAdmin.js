import mongoose from 'mongoose'
import config from '../config/config.js'
import userModel from '../models/user.model.js'
import { EUserRole } from '../constant/application.js'

const createAdmin = async () => {
    try {
        await mongoose.connect(config.database.url)
        console.log('✅ Connected to MongoDB')

        const adminPhone = '+919876543210'

        const existingAdmin = await userModel.findOne({
            role: EUserRole.ADMIN
        })

        if (existingAdmin) {
            console.log('\n✅ Admin already exists:')
            console.log('Phone:', existingAdmin.phoneNumber)
            console.log('Name:', existingAdmin.getFullName())
            console.log('Email:', existingAdmin.email)
            console.log('Role:', existingAdmin.role)
            console.log('\n📱 Login with OTP using this phone number')
        } else {
            const admin = await userModel.create({
                phoneNumber: adminPhone,
                firstName: 'Admin',
                lastName: 'User',
                email: 'admin@rabtnaturals.com',
                role: EUserRole.ADMIN,
                isPhoneVerified: true,
                isEmailVerified: true,
                isActive: true
            })

            console.log('\n🎉 Admin created successfully!')
            console.log('Phone:', admin.phoneNumber)
            console.log('Name:', admin.getFullName())
            console.log('Email:', admin.email)
            console.log('Role:', admin.role)
            console.log('\n📱 Login with OTP using:', adminPhone)
            console.log('💡 In development, OTP is: 000000')
        }

        await mongoose.connection.close()
        console.log('\n✅ Database connection closed')
        process.exit(0)
    } catch (error) {
        console.error('❌ Error:', error.message)
        process.exit(1)
    }
}

createAdmin()
