FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY packages/gidmgcalculator/package.json packages/gidmgcalculator/
COPY packages/ron-utils/package.json packages/ron-utils/
COPY packages/rond/package.json packages/rond/
COPY packages/tailwind-theme/package.json packages/tailwind-theme/
# Bound registry fetches and install hooks, including the Enka asset download.
RUN timeout --kill-after=30s 8m npm ci --foreground-scripts --no-audit --no-fund \
    --fetch-timeout=60000 --fetch-retries=2 --fetch-retry-mintimeout=2000 --fetch-retry-maxtimeout=10000
COPY packages/ packages/
ENV DOCKER_BUILD=1 NEXT_TELEMETRY_DISABLED=1
RUN npm run gidmgcalculator:build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=4201
COPY --from=build --chown=node:node /app/packages/gidmgcalculator/.next/standalone/ ./
WORKDIR /app/packages/gidmgcalculator
COPY --from=build /app/packages/gidmgcalculator/public/ ./public/
COPY --from=build /app/packages/gidmgcalculator/.next/static/ ./.next/static/
# Next.js standalone tracing omits Enka's downloaded game data.
COPY --from=build --chown=node:node /app/node_modules/enka-network-api/cache/ ./.cache/enka/
# Release archives can contain owner-only directories under public.
RUN chmod -R a+rX public
USER node
RUN node -e "require('node:fs').readdirSync('public', { recursive: true })"
EXPOSE 4201
CMD ["node", "server.js"]
