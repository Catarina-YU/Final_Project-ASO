import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A API não envia cabeçalhos CORS; o navegador chama `/api/*` (mesma origem)
  // e o Next encaminha para o backend.
  async rewrites() {
    const target = (process.env.API_PROXY_TARGET ?? "http://localhost:3000").replace(/\/+$/, "");
    return [{ source: "/api/:path*", destination: `${target}/:path*` }];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
