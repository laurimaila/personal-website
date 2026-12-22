FROM --platform=$BUILDPLATFORM node:26-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN npm install -g pnpm@11
WORKDIR /app

# Separate build layer for caching
FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

COPY . .

ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_BACKEND_URL
ARG NEXT_PUBLIC_DIRECTUS_URL
ARG NEXT_PUBLIC_MAP_API_URL

ARG NEXT_PUBLIC_APP_VERSION
ENV NEXT_TELEMETRY_DISABLED=1

# Fail if missing required public URLs
RUN : "${NEXT_PUBLIC_BASE_URL:?build arg is required}" && \
    : "${NEXT_PUBLIC_BACKEND_URL:?build arg is required}" && \
    : "${NEXT_PUBLIC_DIRECTUS_URL:?build arg is required}" && \
    pnpm run build

RUN mkdir /out && \
    mv .next/standalone /out/app && \
    mv /out/app/.next /out/next && \
    cp -r public /out/app/ && \
    cp -r .next/static /out/next/

# Distroless Node 26 for runtime
FROM gcr.io/distroless/nodejs26-debian13:nonroot AS runtime

ENV TZ=Europe/Helsinki
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

WORKDIR /app

COPY --from=build /out/app ./
COPY --from=build --chown=1001:1001 /out/next ./.next

USER 1001:1001

CMD ["server.js"]
