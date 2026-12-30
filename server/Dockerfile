# Se construye desde la raíz del repo: docker build -f server/Dockerfile -t what-eat-today-server .
FROM node:24-alpine
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/*.ts ./
COPY src/data/ingredients.ts ../src/data/ingredients.ts
ENV NODE_ENV=production
USER node
EXPOSE 8787
HEALTHCHECK CMD ["node", "-e", "fetch('http://127.0.0.1:'+(process.env.PORT||8787)+'/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "index.ts"]
