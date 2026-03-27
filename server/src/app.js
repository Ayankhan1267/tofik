import express from 'express'
import router from './router/apiRouter.js'
import globalErrorHandler from './middleware/globalErrorHandler.js'
import responseMessage from './constant/responseMessage.js'
import httpError from './util/httpError.js'
import helmet from 'helmet'
import cors from 'cors'
import config from './config/config.js'
import cookieParser from 'cookie-parser'

const app = express()

app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                connectSrc: [
                    "'self'",
                    'https://hint.stream-io-video.com',
                    'https://*.stream-io-video.com',
                    'wss://*.stream-io-video.com',
                    'https://stream-io-api.com',
                    'https://*.stream-io-api.com',
                    'https://api.razorpay.com',
                    'https://checkout.razorpay.com',
                    'https://lumberjack.razorpay.com',
                    'https://www.google-analytics.com',
                    'https://connect.facebook.net',
                    'https://www.googletagmanager.com',
                    'https://www.facebook.com',
                    'https://mpc-prod-17-s6uit34pua-wl.a.run.app',
                    'https://demo-1.conversionsapigateway.com'
                ],
                imgSrc: ["'self'", 'data:', 'https:', 'http:', 'https://www.facebook.com', 'https://www.google-analytics.com'],
                scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://checkout.razorpay.com', 'https://www.googletagmanager.com', 'https://connect.facebook.net'],
                styleSrc: ["'self'", "'unsafe-inline'"],
                fontSrc: ["'self'", 'data:', 'https:'],
                frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com', 'https://www.facebook.com'],
                mediaSrc: ["'self'", 'https:', 'blob:']
            }
        }
    })
)
const allowedOrigins = [
    config.security.corsOrigin,
    'http://localhost:3000',
    'https://rabtnaturals.com',
    'https://qa.rabtnaturals.com:8443',
    'http://127.0.0.1:5500',
    'https://apiv2.shiprocket.co',
    'https://app.shiprocket.in',
]

app.use(
    cors({
        origin: function (origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true)
            } else {
                callback(new Error('Not allowed by CORS'))
            }
        },
        credentials: true
    })
)

app.use(express.json({ limit: '25mb' }))
app.use(cookieParser())
app.use(express.urlencoded({ extended: true, limit: '25mb' }))

app.use('/v1', router)

app.use((req, res, next) => {
    try {
        throw new Error(responseMessage.ERROR.NOT_FOUND('route'))
    } catch (err) {
        httpError(next, err, req, 404)
    }
})

app.use(globalErrorHandler)

export default app
