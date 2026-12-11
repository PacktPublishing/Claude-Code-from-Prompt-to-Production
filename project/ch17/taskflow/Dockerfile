# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY packages/shared/package*.json ./packages/shared/
COPY packages/api/package*.json ./packages/api/
RUN npm ci --workspace=packages/shared --workspace=packages/api
COPY packages/shared/ ./packages/shared/
COPY packages/api/ ./packages/api/
RUN npm run build --workspace=packages/shared && \
    npm run build --workspace=packages/api

# Stage 2: Production
FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/packages/api/dist ./dist
COPY --from=builder /app/packages/shared/dist ./packages/shared/dist
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 3000
CMD ["node", "dist/server.js"]
