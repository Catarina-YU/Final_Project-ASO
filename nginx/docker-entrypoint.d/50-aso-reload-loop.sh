#!/bin/sh
# Em produção (DOMAIN definido): a cada 6h reavalia o modo e recarrega o Nginx,
# para ele passar a usar certificados recém-emitidos ou renovados pelo certbot.
if [ -n "${DOMAIN:-}" ]; then
    (
        while :; do
            sleep 6h
            if /usr/local/bin/aso-select-config && nginx -t >/dev/null 2>&1; then
                nginx -s reload || echo "aso-nginx: falha ao recarregar" >&2
            else
                echo "aso-nginx: configuração inválida, reload ignorado" >&2
            fi
        done
    ) >/dev/null 2>&1 &
fi
