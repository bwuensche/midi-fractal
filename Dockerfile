# ── Stage 1: Build all packages ──────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Copy package files for dependency install
COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/mcp-server/package.json packages/mcp-server/
COPY packages/api-server/package.json packages/api-server/
COPY packages/web-frontend/package.json packages/web-frontend/

RUN npm ci

# Copy source
COPY tsconfig.base.json ./
COPY packages/shared/ packages/shared/
COPY packages/mcp-server/ packages/mcp-server/
COPY packages/api-server/ packages/api-server/
COPY packages/web-frontend/ packages/web-frontend/

# Build in order: shared → mcp-server → api-server → web-frontend
RUN npm run build:shared && \
    npm run build:mcp-server && \
    npm run build:api-server

# Build frontend with configurable API endpoints
ARG VITE_API_BASE=/api
ARG VITE_WS_URL=
ARG VITE_API_URL=
ENV VITE_API_BASE=$VITE_API_BASE
ENV VITE_WS_URL=$VITE_WS_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build:web-frontend

# ── Stage 2: MCP Server ─────────────────────────────────────
FROM node:22-alpine AS mcp-server

RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -D appuser

WORKDIR /app
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/packages/shared/package.json packages/shared/
COPY --from=builder /app/packages/shared/dist packages/shared/dist
COPY --from=builder /app/packages/mcp-server/package.json packages/mcp-server/
COPY --from=builder /app/packages/mcp-server/dist packages/mcp-server/dist
COPY --from=builder /app/node_modules node_modules

# State file and compositions will be mounted as volumes
RUN mkdir -p /app/compositions /app/state && chown -R appuser:appgroup /app
USER appuser
EXPOSE 50801
CMD ["node", "packages/mcp-server/dist/index.js"]

# ── Stage 3: API Server ─────────────────────────────────────
FROM node:22-alpine AS api-server

RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -D appuser

WORKDIR /app
COPY --from=builder /app/package.json /app/package-lock.json ./
COPY --from=builder /app/packages/shared/package.json packages/shared/
COPY --from=builder /app/packages/shared/dist packages/shared/dist
COPY --from=builder /app/packages/api-server/package.json packages/api-server/
COPY --from=builder /app/packages/api-server/dist packages/api-server/dist
COPY --from=builder /app/node_modules node_modules

# Seed script for importing compositions
COPY docker/seed-compositions.mjs /app/docker/seed-compositions.mjs

RUN mkdir -p /app/data/compositions /app/data/moments && chown -R appuser:appgroup /app
USER appuser
EXPOSE 50802
CMD ["node", "packages/api-server/dist/index.js"]

# ── Stage 4: Frontend (nginx) ───────────────────────────────
FROM nginx:alpine AS web-frontend

# Create non-root nginx setup
RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -D appuser && \
    # nginx needs to write to these locations
    mkdir -p /var/cache/nginx /var/log/nginx /run && \
    chown -R appuser:appgroup /var/cache/nginx /var/log/nginx /run /etc/nginx/conf.d && \
    # Remove default pid file location (needs root); we'll use /tmp
    sed -i 's|/var/run/nginx.pid|/tmp/nginx.pid|' /etc/nginx/nginx.conf

COPY --from=builder --chown=appuser:appgroup /app/packages/web-frontend/dist /usr/share/nginx/html
COPY --chown=appuser:appgroup docker/nginx.conf /etc/nginx/conf.d/default.conf

USER appuser
EXPOSE 50800
