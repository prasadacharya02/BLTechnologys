/** @type {import('next').NextConfig} */
const isProduction = process.env.NODE_ENV === 'production';

// The App Router emits inline bootstrap/RSC scripts. Keep the production policy
// same-origin-only and permit those framework scripts; a nonce policy can
// replace unsafe-inline after dynamic-rendering/preview compatibility is tested.
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline'${isProduction ? '' : " 'unsafe-eval'"}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://plus.unsplash.com https:",
  "font-src 'self' data:",
  `connect-src 'self'${isProduction ? '' : ' ws: wss:'}`,
  'frame-src https://maps.google.com https://www.google.com',
  "manifest-src 'self'",
  ...(isProduction ? ['upgrade-insecure-requests'] : []),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(self)' },
];

if (isProduction) {
  // HSTS is emitted only for production builds. The public ingress must still
  // redirect/reject HTTP and terminate TLS before this header is trusted.
  securityHeaders.push({
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000',
  });
}

const nextConfig = {
  // Disable the Next.js development indicator (N icon).
  devIndicators: false,

  serverExternalPackages: ['mongodb'],

  allowedDevOrigins: ['*.e2b.app', 'localhost', '127.0.0.1'],

  poweredByHeader: false,
  reactStrictMode: true,

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      ...[
        '/admin/:path*',
        '/client/:path*',
        '/partner/:path*',
        '/account',
        '/login',
        '/register',
        '/register/:path*',
        '/employee/:path*',
      ].map((source) => ({
        source,
        headers: [
          { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        ],
      })),
    ];
  },
};

export default nextConfig;
