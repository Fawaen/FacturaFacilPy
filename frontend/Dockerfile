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
EXPOSE 80

# Start the development server
CMD ["npm", "start"]
