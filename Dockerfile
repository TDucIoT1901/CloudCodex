FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build && npm test

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production ATLAS_DATA_DIR=/data
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/scripts/local*.mjs ./scripts/
COPY --from=build --chown=node:node /app/scripts/backup.mjs ./scripts/
COPY --from=build --chown=node:node /app/drizzle ./drizzle
COPY --from=build --chown=node:node /app/package.json ./
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=4s CMD ["node","-e","fetch('http://127.0.0.1:3000/api/health?check=db').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","scripts/local.mjs","--host","0.0.0.0","--port","3000"]
