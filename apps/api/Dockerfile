FROM node:latest
WORKDIR /app
RUN curl -sL https://deb.nodesource.com/setup_14.x | bash -
COPY . .
ENV JWT_SECRET=acme-super-secret-jwt-key
RUN npm install
EXPOSE 3000
CMD ["node", "dist/server.js"]
