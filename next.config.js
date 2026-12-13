// Static assets: the heavy, never-edited-in-place sets are immutable for a year (frames, frames-m, models, posters); screenshots and the hero artwork keep stable names
// the owner may replace, so they revalidate daily. (_next/static is hashed and immutable by default.)
const longCache = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
const dayCache = [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }];
const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
];
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ["three"],
  async headers() {
    return [
      { source: "/(models|frames|frames-m|posters)/:p*", headers: longCache },
      { source: "/(projects)/:p*", headers: dayCache },
      { source: "/hero-bg.webp", headers: dayCache },
      { source: "/cat/:p*", headers: dayCache }, // the cat clip, its silent reverse and the frame-0 thumbnail: stable names the owner may replace, so they revalidate daily (the Contact card re-uses the loader's download from this cache)
      { source: "/:path*", headers: security },
    ];
  },
};
