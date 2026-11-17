FROM node:22.17.0-alpine

WORKDIR /app
COPY server.mjs ./server.mjs

ENV PORT=3031
EXPOSE 3031

USER node
CMD ["node", "server.mjs"]
