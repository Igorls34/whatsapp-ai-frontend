#!/usr/bin/env bash
# Deploy do frontend estático no homesrv (systemd --user).
set -euo pipefail

export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"

APP_DIR="/home/igordev/apps/whatsapp-ai-frontend"
SERVICE="whatsapp-ai-frontend"
BRANCH="master"
WAIT_TOTAL_S=30
WAIT_STEP_S=2
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:4200/index.html}"

cd "$APP_DIR"

OLD_COMMIT="$(git rev-parse HEAD 2>/dev/null || echo '')"

echo "==> [frontend] fetch origin e checkout ${BRANCH}"
git fetch origin --quiet
git checkout -q "${BRANCH}"
git reset --hard -q "origin/${BRANCH}"

COMMIT="$(git rev-parse HEAD)"
echo "==> [frontend] commit ${COMMIT:0:7}"

if [ ! -f "$HOME/.config/systemd/user/whatsapp-ai-frontend.service" ]; then
  echo "==> [frontend] instalando unit systemd"
  cp "$APP_DIR/deploy/whatsapp-ai-frontend.service" "$HOME/.config/systemd/user/whatsapp-ai-frontend.service"
  systemctl --user daemon-reload
fi

echo "==> [frontend] restart ${SERVICE}"
systemctl --user set-environment APP_COMMIT="${COMMIT}" 2>/dev/null || true
systemctl --user restart "${SERVICE}"
systemctl --user enable "${SERVICE}" >/dev/null 2>&1 || true

echo "==> [frontend] healthcheck em ${HEALTH_URL}"
elapsed=0
while [ "$elapsed" -lt "$WAIT_TOTAL_S" ]; do
  sleep "$WAIT_STEP_S"
  elapsed=$((elapsed + WAIT_STEP_S))
  if systemctl --user is-active --quiet "${SERVICE}" && curl -sf "${HEALTH_URL}" >/dev/null 2>&1; then
    echo "==> [frontend] OK: ${COMMIT:0:7} servindo em http://0.0.0.0:4200"
    exit 0
  fi
done

echo "!! [frontend] healthcheck falhou — rollback"
if [ -n "$OLD_COMMIT" ] && [ "$OLD_COMMIT" != "$COMMIT" ]; then
  git reset --hard -q "$OLD_COMMIT"
  systemctl --user restart "${SERVICE}"
  echo "!! [frontend] rollback para ${OLD_COMMIT:0:7} concluído."
fi
exit 1
