/**
 * @type {import('next').NextConfig}
 */

const nextConfig = {
    reactStrictMode: true,
    eslint: {
        ignoreDuringBuilds: true
    },
    async redirects() {
        return [
            {
                source: '/skin-analysis',
                destination: '/skin-analysis/index.html',
                permanent: false,
            },
        ]
    },
    allowedDevOrigins: ['http://localhost:3000', 'http://192.168.1.5:3000'],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'ik.imagekit.io',
                pathname: '/**'
            }
        ],
        unoptimized: true
    }
}

export default nextConfig
