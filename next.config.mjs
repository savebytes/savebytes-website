/** @type {import('next').NextConfig} */
const nextConfig = {
  // Use static export for production builds (next build -> out/)
  output: process.env.NODE_ENV === 'production' ? 'export' : undefined,
  images: { unoptimized: true },
  trailingSlash: false,
  // One stamp for the whole build, so every page reads the same, fresh content (src/site/load.js).
  env: { SITE_BUILD_STAMP: String(Date.now()) },
};
export default nextConfig;
