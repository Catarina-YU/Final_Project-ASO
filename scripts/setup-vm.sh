#!/usr/bin/env bash
# Prepara uma VM Ubuntu/Debian nova para o deploy do ASO.
# Rode UMA vez, como root (ou com sudo), com a sua chave pública já autorizada:
#   sudo bash setup-vm.sh <usuario-deploy>
#
# O que faz:
#   - cria o usuário de deploy (sudo + docker) e copia as chaves SSH do usuário atual
#   - SSH só por chave, sem login de root (recusa continuar se não houver chave)
#   - firewall (ufw) só com as portas 22, 80 e 443
#   - instala Docker e Compose v2
#   - cria ~/aso com o .env vazio (600)
set -euo pipefail

DEPLOY_USER="${1:?uso: sudo bash setup-vm.sh <usuario-deploy>}"
[ "$(id -u)" -eq 0 ] || { echo "Rode como root (sudo)." >&2; exit 1; }

# Chaves de origem: usuário que chamou o sudo, ou root.
SRC_HOME="$(getent passwd "${SUDO_USER:-root}" | cut -d: -f6)"
SRC_KEYS="$SRC_HOME/.ssh/authorized_keys"
[ -s "$SRC_KEYS" ] || { echo "Nenhuma chave em $SRC_KEYS; abortando para não perder o acesso." >&2; exit 1; }

echo ">> Usuário $DEPLOY_USER"
id "$DEPLOY_USER" >/dev/null 2>&1 || adduser --disabled-password --gecos "" "$DEPLOY_USER"
usermod -aG sudo "$DEPLOY_USER"
install -d -m 700 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "/home/$DEPLOY_USER/.ssh"
if [ "$SRC_KEYS" != "/home/$DEPLOY_USER/.ssh/authorized_keys" ]; then
    install -m 600 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "$SRC_KEYS" "/home/$DEPLOY_USER/.ssh/authorized_keys"
fi

echo ">> Docker"
if ! command -v docker >/dev/null 2>&1; then
    curl -fsSL https://get.docker.com | sh
fi
usermod -aG docker "$DEPLOY_USER"
docker compose version

echo ">> Firewall (22, 80, 443)"
apt-get install -y ufw >/dev/null
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo ">> SSH somente por chave"
cat > /etc/ssh/sshd_config.d/99-aso.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
EOF
sshd -t
systemctl reload ssh 2>/dev/null || systemctl reload sshd

echo ">> Pasta do app"
install -d -m 755 -o "$DEPLOY_USER" -g "$DEPLOY_USER" "/home/$DEPLOY_USER/aso"
install -m 600 -o "$DEPLOY_USER" -g "$DEPLOY_USER" /dev/null "/home/$DEPLOY_USER/aso/.env"

cat <<EOF

Pronto. Antes de fechar esta sessão, abra OUTRO terminal e confirme:
  ssh $DEPLOY_USER@<IP-da-VM>
Depois preencha /home/$DEPLOY_USER/aso/.env (modelo: .env.example).
EOF
