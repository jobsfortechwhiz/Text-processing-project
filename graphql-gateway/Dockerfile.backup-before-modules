
FROM node:22-alpine

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev

COPY server.mjs ./

EXPOSE 4000

CMD ["npm", "start"]
