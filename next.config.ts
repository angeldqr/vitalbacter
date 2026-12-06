import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Permite levantar dos servidores de desarrollo en paralelo sin compartir la carpeta de build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  partialPrefetching: true,
  serverExternalPackages: ["@libsql/client", "libsql"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
