import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  reactCompiler: true,
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cms.laurimaila.com' }],
  },
  async redirects() {
    return [
      {
        source: '/page/1',
        destination: '/',
        permanent: true, // 308 redirect for SEO
      },
    ];
  },
};

export default nextConfig;
