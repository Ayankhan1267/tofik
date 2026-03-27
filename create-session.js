import express from 'express'
import consultationModel from './server/src/models/consultation.model.js'
import specialistModel from './server/src/models/specialist.model.js'
import sessionModel from './server/src/models/session.model.js'
import databaseService from './server/src/service/databaseService.js'
import config from './server/src/config/config.js'
import { randomBytes } from 'crypto'
import dotenv from 'dotenv'
dotenv.config({ path: './server/.env.production' })

const app = express()
app.use(express.json())

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Content-Type')
  next()
})

app.post('/create-session', async (req, res) => {
  try {
    const { consultationId, specialistMongoId } = req.body
    const consultation = await consultationModel.findById(consultationId)
    if (!consultation) return res.status(404).json({ error: 'Consultation not found' })
    const specialist = await specialistModel.findById(specialistMongoId)
    if (!specialist) return res.status(404).json({ error: 'Specialist not found' })
    const existingSession = await sessionModel.findOne({ consultation: consultationId })
    if (existingSession) return res.json({ success: true, session: existingSession })
    consultation.acceptBySpecialist(specialist._id)
    await consultation.save()
    const sessionToken = randomBytes(32).toString('hex')
    const sessionUrl = `https://rabtnaturals.com/video-session/${consultation.user}/${sessionToken}`
    const session = await sessionModel.create({
      consultation: consultation._id,
      user: consultation.user,
      specialist: specialist._id,
      sessionToken,
      sessionUrl,
      scheduledStartTime: new Date(consultation.scheduledDate),
      sessionAmount: 0
    })
    res.json({ success: true, session, sessionUrl })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

databaseService.connect().then(() => {
  app.listen(5001, () => console.log('Session helper running on 5001'))
})
