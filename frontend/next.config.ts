import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // A API não envia cabeçalhos CORS; o navegador chama `/api/*` (mesma origem)
  // e o Next encaminha para o backend.
  async rewrites() {
    const target = (process.env.API_PROXY_TARGET ?? "http://localhost:3000").replace(/\/+$/, "");
    return [{ source: "/api/:path*", destination: `${target}/:path*` }];
  },
  // Gera .next/standalone: imagem Docker de produção enxuta.
  output: "standalone",
  // Só no container de desenvolvimento (compose.yaml): bind mounts no Windows não
  // avisam o Next sobre alterações de arquivo, então ele precisa verificar periodicamente.
  ...(process.env.NEXT_WATCH_POLL_MS
    ? { watchOptions: { pollIntervalMs: Number(process.env.NEXT_WATCH_POLL_MS) } }
    : {}),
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
