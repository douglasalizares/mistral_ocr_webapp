# Stage 1: Install dependencies
FROM node:20-alpine AS deps
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Stage 2: Build the application
FROM node:20-alpine AS builder
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build needs env vars for any build-time references.
# Runtime-only vars (API keys) are injected via docker-compose.
ARG NODE_ENV=production
ENV NODE_ENV=$NODE_ENV

RUN pnpm build

# Stage 3: Production runner
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy standalone server output
COPY --from=builder /app/.next/standalone ./
# Copy static assets (not included in standalone)
COPY --from=builder /app/.next/static ./.next/static
# Copy public folder (SVGs, etc.)
COPY --from=builder /app/public ./public

# Create writable directory for OCR images at runtime
RUN mkdir -p /app/public/assets/ocr-images && \
    chown -R nextjs:nodejs /app/public/assets

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
