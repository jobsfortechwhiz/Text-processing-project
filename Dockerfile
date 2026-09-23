FROM node:22-alpine

WORKDIR /app

COPY . .

EXPOSE 8081

CMD ["npx", "--yes", "http-server", "-p", "8081", "-a", "0.0.0.0"]