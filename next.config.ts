import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  reactStrictMode: true,
  /* Left off by default: the study is served by `next dev`/`next start` so that
     POST /api/responses can write submitted sessions to ./responses. Set
     STATIC_EXPORT=1 for a file-only build — that drops the submit endpoint. */
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  // Dev only. Without this, `next dev` serves the HTML to a tunnelled origin
  // but 403s every /_next/ chunk, so a participant on an ngrok link gets a
  // blank page. Has no effect on the static export.
  allowedDevOrigins: [
    "*.ngrok-free.app",
    "*.ngrok-free.dev",
    "*.ngrok.app",
    "*.ngrok.io",
    "*.trycloudflare.com",
  ],
};

export default nextConfig;
