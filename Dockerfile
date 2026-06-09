FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL=http://localhost:3000
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

FROM node:24-alpine AS runner
RUN npm install -g serve
COPY --from=builder /app/dist /app/dist
EXPOSE 8080

CMD ["serve", "-s", "/app/dist", "-l", "8080"]
