/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    // The redesign merges the two project pages into /work.
    // Temporary (307) redirects so this is easy to change later.
    return [
      { source: "/projects", destination: "/work#enterprise", permanent: false },
      { source: "/independent-projects", destination: "/work#independent", permanent: false },
    ];
  },
};

module.exports = nextConfig;
