import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '127.0.0.1',
      }
    ],
  },
  async redirects() {
    return [
      {
        source: '/api/v2/auth/verify-email',
        destination: '/auth/verify-email',
        permanent: false,
      },
    ];
  },
  // Отключаем статическую генерацию для всего проекта
  // Принудительно используем динамический рендеринг
};

export default nextConfig;
