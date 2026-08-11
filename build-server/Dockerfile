FROM node:22-alpine3.23

WORKDIR /home/node/app
COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund

COPY script.js repository.js ./

RUN chown -R node:node /home/node/app
USER node

ENTRYPOINT ["node", "/home/node/app/script.js"]
