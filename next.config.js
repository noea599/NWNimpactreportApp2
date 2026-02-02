/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable image optimization for uploaded screenshots
  images: {
    remotePatterns: [],
  },
  // Increase payload limit for image uploads
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
};

module.exports = nextConfig;
