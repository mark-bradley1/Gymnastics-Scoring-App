# Stage 1: build the web version of the app, with the server address built in.
FROM node:22 AS web
WORKDIR /web
COPY mobile/package.json mobile/package-lock.json ./
RUN npm ci
COPY mobile/ ./
ARG EXPO_PUBLIC_API_URL
ENV EXPO_PUBLIC_API_URL=$EXPO_PUBLIC_API_URL
ENV CI=1
RUN npx expo export --platform web

# Stage 2: Caddy serves the web app and the site configuration.
FROM caddy:2
COPY caddy/Caddyfile /etc/caddy/Caddyfile
COPY --from=web /web/dist /srv/web
