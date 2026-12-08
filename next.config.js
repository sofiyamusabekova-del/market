const { hosts: imageHosts } = require('./lib/image-hosts.json');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Metadata (<title>, description, Open Graph) goes into <head> for every visitor.
  // By default Next 15 streams it into <body> for browsers and Googlebot, but Yandex
  // and link previews (Telegram, WhatsApp) read the raw HTML head.
  htmlLimitedBots: /.*/,
  images: {
    // AVIF first, WebP as fallback; the browser's Accept header picks one
    formats: ['image/avif', 'image/webp'],
    // Only known hosts go through the optimizer. A wildcard here would turn
    // /_next/image into an open proxy for any URL on the internet.
    remotePatterns: imageHosts.map((hostname) => ({ protocol: 'https', hostname })),
    minimumCacheTTL: 60 * 60 * 24 * 7,
  },
};

module.exports = nextConfig;
