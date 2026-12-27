/** @type {import('next').NextConfig} */
const nextConfig = {
  // Streamer avatars and custom link icons are arbitrary remote URLs entered in
  // the admin panel, so they're rendered with plain <img>. Nothing here needs
  // next/image's remote allowlist.
  images: { unoptimized: true },

  // Short, shareable link to the gear list.
  async redirects() {
    return [
      { source: "/specs", destination: "/setup", permanent: false },
      // Pages became posts.
      { source: "/pages", destination: "/posts", permanent: true },
      { source: "/pages/:slug", destination: "/posts/:slug", permanent: true },
      // The FAQ was removed; old links land on Work with me.
      { source: "/faq", destination: "/", permanent: false },
      // The site is one page now; old page links land on their section.
      { source: "/work", destination: "/#work", permanent: false },
      { source: "/what-i-use", destination: "/#tools", permanent: false },
      // Removed tools: old links land on the homepage.
      { source: "/raffle/:path*", destination: "/", permanent: false },
      { source: "/blocked-terms", destination: "/", permanent: false },
      { source: "/commands", destination: "/", permanent: false },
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
