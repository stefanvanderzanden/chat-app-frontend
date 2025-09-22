# Build stage
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

ARG VITE_API_URL_OVERRIDE
ENV VITE_API_URL=$VITE_API_URL_OVERRIDE
ARG VITE_WS_URL_OVERRIDE
ENV VITE_WS_URL=$VITE_WS_URL_OVERRIDE


RUN npm run build

# Serve stage
FROM nginx:1.25
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]