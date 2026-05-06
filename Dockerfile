FROM node:20-alpine AS base
RUN npm install -g pnpm

FROM base AS deps
WORKDIR /app
COPY nodejs/package.json nodejs/pnpm-workspace.yaml nodejs/pnpm-lock.yaml ./
COPY nodejs/apps/api/package.json ./apps/api/
COPY nodejs/apps/web/package.json ./apps/web/
COPY nodejs/packages ./packages/
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY nodejs ./
RUN pnpm --filter @redgate/api build

FROM node:20-alpine
WORKDIR /app
RUN npm install -g pnpm
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/
COPY --from=builder /app/apps/api/drizzle.config.ts ./apps/api/
ENV NODE_ENV=production
WORKDIR /app/apps/api
EXPOSE 3001
CMD ["node", "dist/index.js"]
