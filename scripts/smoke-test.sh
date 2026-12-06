#!/usr/bin/env bash
# Teste de fumaça usado no teste de integração (CI) e no pós-deploy.
#   bash scripts/smoke-test.sh <url-base>      ex.: http://localhost  |  https://meu-dominio
# Verifica: /api/health, gravação e leitura no banco pela API (categoria + tarefa) e o front.
# Os dados criados são removidos ao final. Sai com código != 0 se qualquer etapa falhar.
set -euo pipefail

BASE_URL="${1:?uso: smoke-test.sh <url-base>}"
BASE_URL="${BASE_URL%/}"
WAIT_SECONDS="${SMOKE_WAIT_SECONDS:-120}"

curl_json() { curl -fsS --max-time 10 -H 'Content-Type: application/json' "$@"; }
step() { printf '\n==> %s\n' "$*"; }
fail() { printf 'FALHOU: %s\n' "$*" >&2; exit 1; }

TASK_ID=""
TYPE_ID=""
cleanup() {
  [ -n "$TASK_ID" ] && curl -fsS --max-time 10 -X DELETE "$BASE_URL/api/task/$TASK_ID/destroy" >/dev/null 2>&1 || true
  [ -n "$TYPE_ID" ] && curl -fsS --max-time 10 -X DELETE "$BASE_URL/api/type/$TYPE_ID/destroy" >/dev/null 2>&1 || true
}
trap cleanup EXIT

step "Aguardando $BASE_URL/api/health (até ${WAIT_SECONDS}s)"
deadline=$((SECONDS + WAIT_SECONDS))
until curl -fsS --max-time 5 "$BASE_URL/api/health" 2>/dev/null | jq -e '.status == "ok"' >/dev/null 2>&1; do
  [ "$SECONDS" -lt "$deadline" ] || fail "/api/health não respondeu ok a tempo"
  sleep 3
done
echo "health ok"

step "Gravando e lendo no banco pela API"
suffix="$(date +%s)-$RANDOM"
TYPE_ID="$(curl_json -X POST -d "{\"name\":\"smoke-$suffix\"}" "$BASE_URL/api/type/create" | jq -er '.id')" \
  || fail "não foi possível criar a categoria"
curl_json "$BASE_URL/api/type/list" | jq -e --argjson id "$TYPE_ID" 'any(.[]; .id == $id)' >/dev/null \
  || fail "categoria criada não apareceu na listagem"

TASK_ID="$(curl_json -X POST -d "{\"title\":\"smoke-$suffix\",\"type_id\":$TYPE_ID}" "$BASE_URL/api/task/create" | jq -er '.id')" \
  || fail "não foi possível criar a tarefa"
curl_json "$BASE_URL/api/task/list" | jq -e --argjson id "$TASK_ID" 'any(.[]; .id == $id)' >/dev/null \
  || fail "tarefa criada não apareceu na listagem"
curl_json -X PATCH "$BASE_URL/api/task/$TASK_ID/complete" | jq -e '.isCompleted == true' >/dev/null \
  || fail "tarefa não foi concluída"
echo "gravação e leitura ok (categoria $TYPE_ID, tarefa $TASK_ID)"

step "Front-end"
curl -fsS --max-time 10 -o /dev/null "$BASE_URL/" || fail "front não respondeu em $BASE_URL/"
echo "front ok"

step "Monitoramento protegido"
status_of() { curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$@"; }
[ "$(status_of "$BASE_URL/grafana/api/health")" = "200" ] || fail "Grafana não respondeu em /grafana/"
[ "$(status_of "$BASE_URL/grafana/api/search")" = "401" ] || fail "Grafana está acessível sem login"
[ "$(status_of "$BASE_URL/api/metrics")" = "404" ] || fail "/api/metrics não deveria estar público"
echo "grafana exige login e /metrics não está público"

printf '\nSmoke test concluído com sucesso.\n'
