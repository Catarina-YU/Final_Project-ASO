# Nginx sem privilégios de root (escuta em 8080 dentro do container).
FROM nginxinc/nginx-unprivileged:1.31.7-alpine3.24

COPY default.conf /etc/nginx/conf.d/default.conf

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/nginx-health || exit 1
