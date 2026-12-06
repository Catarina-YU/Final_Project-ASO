#!/bin/sh
# Escolhe a configuração do Nginx:
#   - modo tls   : DOMAIN definido e certificado existente em /etc/letsencrypt/live/$DOMAIN
#   - modo plain : caso contrário (dev, CI e primeiro start, antes do certificado)
# Idempotente: só reescreve o arquivo quando o conteúdo muda.
set -eu

CONF=/etc/nginx/conf.d/default.conf
DOMAIN="${DOMAIN:-}"

if [ -n "$DOMAIN" ]; then
    case "$DOMAIN" in
        *[!A-Za-z0-9.-]*) echo "aso-nginx: DOMAIN inválido: '$DOMAIN'" >&2; exit 1 ;;
    esac
fi

CERT_DIR="/etc/letsencrypt/live/$DOMAIN"
if [ -n "$DOMAIN" ] && [ -r "$CERT_DIR/fullchain.pem" ] && [ -r "$CERT_DIR/privkey.pem" ]; then
    mode=tls
else
    mode=plain
fi

sed "s|__DOMAIN__|$DOMAIN|g" "/etc/nginx/aso/$mode.conf" > "$CONF.new"
if [ -f "$CONF" ] && cmp -s "$CONF" "$CONF.new"; then
    rm -f "$CONF.new"
else
    mv "$CONF.new" "$CONF"
fi
echo "aso-nginx: modo $mode"
