/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Render runs the frontend and backend as separate services. Keep the
  // browser on one origin and proxy API/file/MCP requests server-side.
  async rewrites() {
    const configuredBackendUrl = process.env.BACKEND_URL || process.env.API_URL
    if (!configuredBackendUrl) return []
    const backendUrl = /^https?:\/\//.test(configuredBackendUrl)
      ? configuredBackendUrl
      : `https://${configuredBackendUrl}`
    return [
      { source: '/api/:path*', destination: `${backendUrl}/api/:path*` },
      { source: '/uploads/:path*', destination: `${backendUrl}/uploads/:path*` },
      { source: '/mcp/:path*', destination: `${backendUrl}/mcp/:path*` },
    ]
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=()' },
        ],
      },
    ]
  },
}

module.exports = nextConfig
