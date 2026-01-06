FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Cài đặt dependencies
RUN npm install

# Copy toàn bộ code
COPY . .

# Build NEXT.JS (Optional for production, but kept simple for dev)
# EXPOSE internal port (Next.js default)
EXPOSE 3000

# Chạy dev server
CMD ["npm", "run", "dev"]