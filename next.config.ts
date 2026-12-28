import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: ['192.168.0.105', '192.168.*.*', '10.*.*.*', '*.local'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
