FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY . .

RUN node init-db.js

EXPOSE 3001

CMD ["node", "server.js"]
