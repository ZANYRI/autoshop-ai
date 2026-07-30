FROM node:20-alpine

ARG CACHE_BUST
WORKDIR /app

COPY package*.json ./
RUN npm ci --cache /tmp/.npm

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0"]
