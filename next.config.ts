import type { NextConfig } from "next";

// Every page is static. cacheComponents stays off on purpose: with it, Next.js keeps the previous
// pages mounted and hidden, which would leave several copies of the cards and timers in the document.
const nextConfig: NextConfig = {};

export default nextConfig;
