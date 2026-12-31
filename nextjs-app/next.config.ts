import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@library/shared'],
};

export default nextConfig;
