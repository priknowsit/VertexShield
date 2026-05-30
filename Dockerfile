# --- STAGE 1: Compilation Build ---
FROM node:20-alpine AS builder

WORKDIR /app

# Copy dependency graphs
COPY package*.json ./

# Install development and module dependencies
RUN npm ci

# Copy full-stack typescript code sources
COPY . .

# Compile optimized static frontend bundle & centralized server.cjs execution engine
RUN npm run build

# --- STAGE 2: Lightweight Runtime Deployment ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy compiled distribution maps
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./

# Install only production-grade node modules
RUN npm ci --only=production

EXPOSE 3000

# Start compiled server process
CMD ["node", "dist/server.cjs"]
