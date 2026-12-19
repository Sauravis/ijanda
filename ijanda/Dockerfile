# App Expo de iJanda para desarrollo con Docker Compose (versión web y Expo Go).

FROM node:22-bookworm-slim
WORKDIR /app

# Dependencias exactas de package-lock.json (binarios de Linux, dentro de la imagen).
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

ENV EXPO_PORT=8081
EXPOSE 8081
# Servidor de desarrollo de Expo (Metro). La versión web se abre en http://localhost:$EXPO_PORT.
CMD ["sh", "-c", "exec npx expo start --web --port \"$EXPO_PORT\""]
