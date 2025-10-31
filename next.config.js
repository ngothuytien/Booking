const withTwin = require("./withTwin.js");
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

/**
 * @type {import('next').NextConfig}
 */
module.exports = withTwin({
  // reactStrictMode: true, // < Recommended by Next
  experimental: {
    appDir: true,
    typedRoutes: true,
  },
  images: {
    domains: [
      "www.bookingcampus.com",
      "assets.dev.bookingcampus.com",
      "assets.bookingcampus.com",
      "assets.bookingcampus.cloud"
    ],
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },
});
