import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*', '*.local'],
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/projects/personal-portfolio-v1',
        destination: '/projects/personal-portfolio',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
