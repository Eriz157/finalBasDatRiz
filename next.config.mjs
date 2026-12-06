/** @type {import('next').NextConfig} */
export default {
  serverExternalPackages: ['pg'],
  experimental: { serverActions: { bodySizeLimit: '3mb' } },
  turbopack: { root: import.meta.dirname },
};
