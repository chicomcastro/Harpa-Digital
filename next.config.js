/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export is not compatible with API routes
  // For full SSG, we'll use generateStaticParams in pages
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
}

module.exports = nextConfig

