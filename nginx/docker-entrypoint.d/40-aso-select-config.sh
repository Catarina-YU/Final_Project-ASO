#!/bin/sh
# Executado pelo entrypoint da imagem do Nginx antes de iniciar o servidor.
exec /usr/local/bin/aso-select-config
