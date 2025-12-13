import mongoose from 'mongoose'
import config from '../config/config.js'
import userModel from '../models/user.model.js'
import specialistModel from '../models/specialist.model.js'
import { EUserRole } from '../constant/application.js'

const specialistsData = [
    {
        name: 'Dr. Priya Sharma',
        email: 'priya.sharma@rabtnaturals.com',
        phoneNumber: '+919876543201',
        commissionPercentage: 20
    },
    {
        name: 'Dr. Arjun Mehta',
        email: 'arjun.mehta@rabtnaturals.com',
        phoneNumber: '+919876543202',
        commissionPercentage: 25
    },
    {
        name: 'Dr. Neha Verma',
        email: 'neha.verma@rabtnaturals.com',
        phoneNumber: '+919876543203',
        commissionPercentage: 20
    },
    {
        name: 'Dr. Rahul Kapoor',
        email: 'rahul.kapoor@rabtnaturals.com',
        phoneNumber: '+919876543204',
        commissionPercentage: 22
    },
    {
        name: 'Dr. Anjali Singh',
        email: 'anjali.singh@rabtnaturals.com',
        phoneNumber: '+919876543205',
        commissionPercentage: 23
    }
]

const createSpecialists = async () => {
    try {
        await mongoose.connect(config.database.url)
        console.log('✅ Connected to MongoDB\n')

        let created = 0
        let skipped = 0

        for (const specialistData of specialistsData) {
            const existingUser = await userModel.findOne({ email: specialistData.email })

            if (existingUser) {
                console.log(`⏭️  Skipped: ${specialistData.name} (already exists)`)
                skipped++
                continue
            }

            const user = await userModel.create({
                email: specialistData.email,
                phoneNumber: specialistData.phoneNumber,
                firstName: specialistData.name.split(' ')[1],
                lastName: specialistData.name.split(' ').slice(2).join(' ') || specialistData.name.split(' ')[0],
                role: EUserRole.SKIN_SPECIALIST,
                isEmailVerified: true,
                isPhoneVerified: true,
                isActive: true
            })

            const specialist = await specialistModel.create({
                user: user._id,
                name: specialistData.name,
                email: specialistData.email,
                phoneNumber: specialistData.phoneNumber,
                commissionPercentage: specialistData.commissionPercentage,
                isActive: true
            })

            console.log(`✅ Created: ${specialist.name}`)
            console.log(`   📱 Phone: ${specialist.phoneNumber}`)
            console.log(`   📧 Email: ${specialist.email}`)
            console.log(`   💰 Commission: ${specialist.commissionPercentage}%\n`)
            created++
        }

        console.log('\n📊 Summary:')
        console.log(`✅ Created: ${created} specialists`)
        console.log(`⏭️  Skipped: ${skipped} specialists (already exist)`)
        console.log(`📱 Total Specialists: ${created + skipped}`)
        console.log('\n💡 Login OTP in development: 000000')

        await mongoose.connection.close()
        console.log('\n✅ Database connection closed')
        process.exit(0)
    } catch (error) {
        console.error('❌ Error:', error.message)
        process.exit(1)
    }
}

createSpecialists()
