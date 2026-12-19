# The frontend as CI built it; frontend/Dockerfile builds it from source instead.
FROM nginx:1.30-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY frontend/dist /usr/share/nginx/html
