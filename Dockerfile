FROM node:22-alpine
WORKDIR /app
COPY package.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm install --no-audit --no-fund && npm run build && npm prune --omit=dev
ENTRYPOINT ["node", "dist/bin/pagefacet-mcp.js"]
