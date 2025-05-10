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

# Set the API URL environment variable
ARG REACT_APP_API_URL
ENV REACT_APP_API_URL=${REACT_APP_API_URL}

# Expose port 3000 (React's default development port)
EXPOSE 3000

# Start the development server
CMD ["npm", "start"]
