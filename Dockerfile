
# Étape 1 : Build Angular
FROM node:22-alpine AS builder

WORKDIR /app

# Copier les dépendances
COPY package*.json ./

# Installer les dépendances du projet
RUN npm ci

# Copier le code source
COPY . .

# Construire Angular
RUN npm run build

# Étape 2 : Serveur Nginx
FROM nginx:alpine

# Copier le résultat du build
COPY --from=builder /app/dist/front-sn-ang/browser /usr/share/nginx/html

# Configuration Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
