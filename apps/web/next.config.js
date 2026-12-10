module.exports = {
  reactStrictMode: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "**" }] },
  env: {
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] }];
  },
};
