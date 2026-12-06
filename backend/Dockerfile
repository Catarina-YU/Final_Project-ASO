# syntax=docker/dockerfile:1
ARG NODE_IMAGE=node:24.23.0-alpine3.24

# --- Base: Node + pnpm (versão fixada) ---
FROM ${NODE_IMAGE} AS base
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.20.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# --- Dependências completas (dev + build) ---
FROM base AS deps
RUN pnpm install --frozen-lockfile

# --- Desenvolvimento: código montado por volume (compose.yaml) ---
FROM deps AS dev
COPY tsconfig.json nodemon.json ./
COPY src ./src
RUN chown -R node:node /app
USER node
ENV NODE_ENV=development
EXPOSE 3000
CMD ["./node_modules/.bin/nodemon", "--legacy-watch", "--exec", "node --import tsx ./src/index.ts"]

# --- Build do TypeScript ---
FROM deps AS build
COPY tsconfig.json ./
COPY src ./src
RUN pnpm build

# --- Somente dependências de produção ---
FROM base AS prod-deps
RUN pnpm install --prod --frozen-lockfile

# --- Produção: imagem final enxuta, sem pnpm e sem root ---
FROM ${NODE_IMAGE} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "dist/index.js"]
