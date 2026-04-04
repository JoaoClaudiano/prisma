# ── Build stage ───────────────────────────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ── Runtime stage ──────────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

# Non-root user for security
RUN addgroup -S prisma && adduser -S prisma -G prisma

# Copy only what is needed to run the server
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY backend/   ./backend/
COPY frontend/  ./frontend/
COPY Index.html ./
COPY public/    ./public/

# Ensure the data directory exists and is writable by the non-root user.
# Only chown public/data — chowning all of /app (including node_modules) is
# extremely slow and causes Render builds to hang.
RUN mkdir -p /app/public/data && chown prisma:prisma /app/public/data

USER prisma

EXPOSE 3000
ENV PORT=3000
ENV NODE_ENV=production

CMD ["node", "backend/api/server.js"]
