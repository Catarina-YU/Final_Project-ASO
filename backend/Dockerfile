# --- Estágio 1: Dependências e Build ---
FROM node:24-slim AS builder

WORKDIR /app

# Habilita pnpm via corepack
RUN corepack enable && corepack prepare pnpm@11.20.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json ./
RUN pnpm install --frozen-lockfile

COPY src ./src
RUN pnpm build

# --- Estágio 2: Runtime de Produção ---
FROM node:24-slim AS runner

WORKDIR /app
ENV NODE_ENV=production

RUN corepack enable && corepack prepare pnpm@11.20.0 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --prod --frozen-lockfile

COPY --from=builder /app/dist ./dist

EXPOSE 3000

# Ajuste o caminho se o entrypoint compilado for dist/server.js ou dist/index.js
CMD ["node", "dist/index.js"]