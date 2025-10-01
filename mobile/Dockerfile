# Mobile Dockerfile
FROM node:20

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install -g expo-cli && npm install

COPY . .

CMD ["expo", "start", "--tunnel"]
