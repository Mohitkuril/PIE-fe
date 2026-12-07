# PIE shell with every remote under /remotes/<name>/ (same layout as the Option 1 Amplify app).
# Build from the repo root:
#   docker build -f root/Dockerfile -t pie-shell .
FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10 --activate
COPY . .
ARG TARGET_BRANCH=dev
ENV TARGET_BRANCH=${TARGET_BRANCH}
RUN pnpm install --frozen-lockfile
RUN pnpm run build && pnpm run verify:dist

FROM nginx:1.27-alpine
COPY root/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/root/dist /usr/share/nginx/html
EXPOSE 80
