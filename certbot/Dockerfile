FROM certbot/certbot:v5.10.0

# Mesmo UID/GID (101) do usuário `nginx` da imagem nginx-unprivileged:
# os certificados e chaves emitidos ficam legíveis pelo Nginx sem relaxar permissões.
RUN mkdir -p /etc/letsencrypt /var/lib/letsencrypt /var/log/letsencrypt /var/www/certbot \
 && chown -R 101:101 /etc/letsencrypt /var/lib/letsencrypt /var/log/letsencrypt /var/www/certbot

COPY entrypoint.sh /usr/local/bin/aso-certbot
RUN chmod 755 /usr/local/bin/aso-certbot

USER 101:101
ENTRYPOINT ["/usr/local/bin/aso-certbot"]
CMD ["renew"]

# O laço de renovação atualiza /tmp/heartbeat a cada 12h; saudável se foi atualizado nas últimas ~13h.
HEALTHCHECK --interval=1h --timeout=10s --start-period=2m --retries=1 \
  CMD test -n "$(find /tmp/heartbeat -mmin -800 2>/dev/null)" || exit 1
