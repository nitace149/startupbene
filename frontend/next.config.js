/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Proxy /api requests to the Express backend in development
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5001/api/:path*'
      }
    ];
  },
  // Allow external images if needed in the future
  images: {
    remotePatterns: []
  }
};

module.exports = nextConfig;
