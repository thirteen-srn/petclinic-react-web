FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
RUN npm run build
FROM nginx:alpine
COPY --from=build --chown=10001:10001 /app/dist /site
COPY nginx.conf /etc/nginx/petclinic.conf.template
COPY entrypoint.sh /entrypoint.sh
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["sh", "/entrypoint.sh"]
