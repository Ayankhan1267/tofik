import dotenvFlow from 'dotenv-flow'

dotenvFlow.config()

const config = {
    env: process.env.ENV || 'development',
    server: {
        port: parseInt(process.env.PORT || '5000', 10),
        url: process.env.SERVER_URL || 'http://localhost:5000'
    },
    database: {
        url: process.env.DATABASE_URL
    },
    auth: {
        jwtSecret: process.env.JWT_SECRET,
        jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
        jwtExpiresIn: '1d',
        jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
    },
    email: {
        service: process.env.EMAIL_SERVICE,
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT || '587', 10),
        user: process.env.EMAIL_USER,
        password: process.env.EMAIL_PASSWORD,
        from: process.env.EMAIL_FROM
    },
    security: {
        corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
        rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
        rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10)
    },
    client: {
        url: process.env.CLIENT_URL || 'http://localhost:3000'
    },
    payment: {
        razorpay_key_id: process.env.RAZORPAY_KEY_ID,
        razorpay_key_secret: process.env.RAZORPAY_KEY_SECRET
    },
    imageKit: {
        IMAGEKIT_PUBLIC_KEY: process.env.IMAGEKIT_PUBLIC_KEY,
        IMAGEKIT_PRIVATE_KEY: process.env.IMAGEKIT_PRIVATE_KEY,
        IMAGEKIT_URL_ENDPOINT: process.env.IMAGEKIT_URL_ENDPOINT
    },
    shiprocket: {
        apiUrl: 'https://apiv2.shiprocket.in/v1/external',
        email: process.env.SHIPROCKET_EMAIL || 'your_shiprocket_email',
        password: process.env.SHIPROCKET_PASSWORD || 'your_shiprocket_password',
        webhookToken: process.env.SHIPROCKET_WEBHOOK_TOKEN
    },
    twofactor: {
        TWOF_ACTOR_API_KEY: process.env.TWOF_ACTOR_API_KEY,
        TWOF_ACTOR_OTP_TEMPLATE: process.env.TWOF_ACTOR_OTP_TEMPLATE || "OTP1"
    },
    openai: {
        apiKey: process.env.OPENAI_API_KEY
    },
    stream: {
        apiKey: process.env.STREAM_API_KEY,
        apiSecret: process.env.STREAM_API_SECRET
    }
}


export default config
