/** @type {import('next').NextConfig} */
const nextConfig = {
  // Only enable static export when building for Capacitor APK
  // Set STATIC_EXPORT=true when running: STATIC_EXPORT=true npm run build
  ...(process.env.STATIC_EXPORT === 'true' ? { output: 'export' } : {}),
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/uploads/**',
      },
    ],
  },
};

export default nextConfig;

