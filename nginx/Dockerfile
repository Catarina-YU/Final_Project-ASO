# Nginx sem privilégios de root (escuta em 8080 e 8443 dentro do container).
FROM nginxinc/nginx-unprivileged:1.31.7-alpine3.24

USER root
RUN rm -f /etc/nginx/conf.d/default.conf
COPY aso/ /etc/nginx/aso/
COPY select-config.sh /usr/local/bin/aso-select-config
COPY docker-entrypoint.d/ /docker-entrypoint.d/
RUN chmod 755 /usr/local/bin/aso-select-config /docker-entrypoint.d/40-aso-select-config.sh /docker-entrypoint.d/50-aso-reload-loop.sh
USER 101

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/nginx-health || exit 1
