/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
        domains: ['finnhub.io'],
    },
    serverExternalPackages: ['@prisma/client'],
}

module.exports = nextConfig
