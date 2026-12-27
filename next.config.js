const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

const LARAVEL = "http://localhost:8000";

module.exports = (phase) => {
  const base = {
    eslint: { ignoreDuringBuilds: true },
    images: { unoptimized: true },
    trailingSlash: true,
  };

  if (phase !== PHASE_DEVELOPMENT_SERVER) return { ...base, output: "export" };

  return {
    ...base,
    skipTrailingSlashRedirect: true,
    async rewrites() {
      return [
        { source: "/api/:path*", destination: `${LARAVEL}/api/:path*` },
        { source: "/sanctum/:path*", destination: `${LARAVEL}/sanctum/:path*` },
      ];
    },
  };
};
