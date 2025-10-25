# Multi-stage Dockerfile for Eshet Games Next.js Application

# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat openssl

WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

# Stage 2: Builder
FROM node:20-alpine AS builder
RUN apk add --no-cache openssl

WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client
RUN npx prisma generate

# Disable telemetry during build
ENV NEXT_TELEMETRY_DISABLED=1

# Build the application
# Note: We don't run 'next build' in development mode, but include it for production builds
# RUN yarn build

# Stage 3: Development Runner
FROM node:20-alpine AS development
RUN apk add --no-cache libc6-compat openssl postgresql-client

WORKDIR /app

# Copy node_modules and source code
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client in the final stage
RUN npx prisma generate

ENV NODE_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

EXPOSE 3000
EXPOSE 3001

# Create a startup script
RUN echo '#!/bin/sh' > /app/docker-entrypoint.sh && \
    echo 'set -e' >> /app/docker-entrypoint.sh && \
    echo 'echo "Generating Prisma Client..."' >> /app/docker-entrypoint.sh && \
    echo 'npx prisma generate' >> /app/docker-entrypoint.sh && \
    echo 'echo "Waiting for database to be ready..."' >> /app/docker-entrypoint.sh && \
    echo 'until pg_isready -h postgres -p 5432 -U eshet_user; do' >> /app/docker-entrypoint.sh && \
    echo '  echo "Waiting for postgres..."' >> /app/docker-entrypoint.sh && \
    echo '  sleep 2' >> /app/docker-entrypoint.sh && \
    echo 'done' >> /app/docker-entrypoint.sh && \
    echo 'echo "Database is ready!"' >> /app/docker-entrypoint.sh && \
    echo 'echo "Pushing database schema..."' >> /app/docker-entrypoint.sh && \
    echo 'npx prisma db push' >> /app/docker-entrypoint.sh && \
    echo 'echo "Starting Next.js development server..."' >> /app/docker-entrypoint.sh && \
    echo 'exec yarn dev' >> /app/docker-entrypoint.sh && \
    chmod +x /app/docker-entrypoint.sh

CMD ["/app/docker-entrypoint.sh"]

# Stage 4: Production Runner (optional, for production builds)
FROM node:20-alpine AS production
RUN apk add --no-cache libc6-compat openssl postgresql-client

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Copy built application from builder
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000
EXPOSE 3001

CMD ["node", "server.js"]
