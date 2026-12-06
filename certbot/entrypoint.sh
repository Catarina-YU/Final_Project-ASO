#!/bin/sh
# Uso:
#   aso-certbot issue   emite o certificado de $DOMAIN (uma vez, na primeira instalação)
#   aso-certbot renew   laço de renovação (padrão do container): tenta a cada 12h
#
# Variáveis: DOMAIN (obrigatória), LETSENCRYPT_EMAIL (obrigatória no issue),
#            LETSENCRYPT_STAGING=1 (ambiente de testes da Let's Encrypt, sem limites),
#            LETSENCRYPT_FORCE=1 (força nova emissão, ex.: trocar certificado de teste pelo real).
set -eu

: "${DOMAIN:?Defina DOMAIN}"

case "${1:-renew}" in
    issue)
        : "${LETSENCRYPT_EMAIL:?Defina LETSENCRYPT_EMAIL}"
        extra=""
        [ "${LETSENCRYPT_STAGING:-0}" = "1" ] && extra="$extra --staging"
        [ "${LETSENCRYPT_FORCE:-0}" = "1" ] && extra="$extra --force-renewal"
        # shellcheck disable=SC2086
        exec certbot certonly --webroot -w /var/www/certbot \
            -d "$DOMAIN" --email "$LETSENCRYPT_EMAIL" \
            --agree-tos --no-eff-email --non-interactive $extra
        ;;
    renew)
        while :; do
            certbot renew --quiet || echo "aso-certbot: falha na renovação, nova tentativa em 12h" >&2
            touch /tmp/heartbeat
            sleep 12h
        done
        ;;
    *)
        echo "uso: aso-certbot [issue|renew]" >&2
        exit 2
        ;;
esac
