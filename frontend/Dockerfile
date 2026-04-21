FROM node:18-alpine

WORKDIR /app

# Copy package.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the code
COPY . .

# Crear la estructura de directorios si no existe
RUN mkdir -p public

# Expose port 3000 (React's default development port)
EXPOSE 3000

# Start the development server (HOST=0.0.0.0 ensures it binds to all interfaces inside the container)
CMD ["sh", "-c", "HOST=0.0.0.0 npm start"]
