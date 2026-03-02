# Build stage
FROM node:22-alpine AS build

WORKDIR /app

# Install pnpm
RUN corepack enable && corepack prepare pnpm@10.18.1 --activate

# Copy package files
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copy source and build
COPY . .
RUN pnpm run build

# Production stage - serve with nginx
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built files from build stage
COPY --from=build /app/dist /usr/share/nginx/html

# Environment variable substitution in nginx
# The DN_SERVER env var is replaced at runtime via sed in entrypoint

RUN echo '#!/bin/sh\n\
echo "server $DN_SERVER;" > /etc/nginx/conf.d/server.conf\n\
exec nginx -g "daemon off;"\
' > /docker-entrypoint.d/50-envsubst.sh && chmod +x /docker-entrypoint.d/50-envsubst.sh

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
