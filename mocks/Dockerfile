# Use Node.js LTS Alpine for smaller image size
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY ./mocks/package.json ./mocks/package-lock.json ./

# Install pnpm and dependencies
RUN npm install

# Copy source files
COPY mocks/src ./src

# Expose the mock server port
EXPOSE 3752

# Run the mock server
CMD ["node", "src/server.js"]
