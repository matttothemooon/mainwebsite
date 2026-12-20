/** @type {import('next').NextConfig} */
const nextConfig = {
  // Streamer avatars and custom link icons are arbitrary remote URLs entered in
  // the admin panel, so they're rendered with plain <img>. Nothing here needs
  // next/image's remote allowlist.
  images: { unoptimized: true },

  // Short, shareable link to the gear list.
  async redirects() {
    return [
      { source: "/specs", destination: "/what-i-use#setup", permanent: false },
      // Pages became posts.
      { source: "/pages", destination: "/posts", permanent: true },
      { source: "/pages/:slug", destination: "/posts/:slug", permanent: true },
      // The FAQ moved to the bottom of Work with me.
      { source: "/faq", destination: "/work#faq", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        // Uploaded icons may be SVG, which can carry scripts. They are served
        // from this origin out of public/uploads, so they get a CSP that makes
        // them inert.
        source: "/uploads/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'none'; style-src 'unsafe-inline'; sandbox" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;
