
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import skinProfileModel from './server/src/models/skinProfile.model.js'
import specialistModel from './server/src/models/specialist.model.js'
import databaseService from './server/src/service/databaseService.js'
import dotenv from 'dotenv'
dotenv.config({ path: './server/.env' })

const app = express()
app.use(cors({ origin: '*' }))
app.use(express.json())
const JWT_SECRET = process.env.JWT_SECRET

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  try { req.user = jwt.verify(token, JWT_SECRET); next() }
  catch { res.status(401).json({ error: 'Invalid token' }) }
}

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.patch('/skin-profiles/:id/skin-data', auth, async (req, res) => {
  try {
    const specialist = await specialistModel.findOne({ user: req.user.userId })
    const profile = await skinProfileModel.findById(req.params.id)
    profile.updateBySpecialist(req.body, specialist._id)
    await profile.save()
    res.json({ success: true, data: profile })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

app.patch('/skin-profiles/:id/routine', auth, async (req, res) => {
  try {
    const specialist = await specialistModel.findOne({ user: req.user.userId })
    const profile = await skinProfileModel.findById(req.params.id)
    profile.updateSkinRoutine(req.body)
    await profile.save()
    res.json({ success: true, data: profile })
  } catch (e) { res.status(500).json({ error: e.message }) }
})

databaseService.connect().then(() => {
  app.listen(5001, () => console.log('Skin helper running on port 5001'))
}).catch(e => { console.error(e); process.exit(1) })
