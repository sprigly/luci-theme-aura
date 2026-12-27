#!/usr/bin/env bash
set -euo pipefail

# Local development deploy helper for luci-theme-aura (OpenWrt 25.12+).
# Configure target via environment variables or a gitignored .deploy.env file:
#   ROUTER_HOST=root@192.168.1.1          # direct LAN deploy
#   RELAY_HOST=user@relay.example.com     # optional SSH jump/relay host
#   ROUTER_KEY=~/.ssh/id_router           # optional key path on relay host

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
if [ -f "$ROOT_DIR/.deploy.env" ]; then
  # shellcheck disable=SC1091
  . "$ROOT_DIR/.deploy.env"
fi

ROUTER_HOST="${ROUTER_HOST:-root@192.168.1.1}"
RELAY_HOST="${RELAY_HOST:-}"
ROUTER_KEY="${ROUTER_KEY:-}"
ACTIVATE="${1:-no}"

run_remote() {
  local script="$1"
  if [ -n "$RELAY_HOST" ]; then
    local key_arg=""
    [ -n "$ROUTER_KEY" ] && key_arg="-i $ROUTER_KEY"
    ssh -o BatchMode=yes "$RELAY_HOST" "ssh $key_arg -o BatchMode=yes $ROUTER_HOST '$script'"
  else
    ssh -o BatchMode=yes "$ROUTER_HOST" "$script"
  fi
}

echo "[1/3] Packing luci-theme-aura files..."
INSTALL_CMD='
  set -e
  mkdir -p /usr/share/ucode/luci/template/themes/aura \
           /www/luci-static/aura \
           /www/luci-static/resources/view/system \
           /usr/share/luci/menu.d \
           /usr/share/rpcd/acl.d \
           /usr/libexec \
           /etc/config \
           /tmp/aura-stage
  rm -rf /tmp/aura-stage/*
  tar -C /tmp/aura-stage -xzf -
  cp -f /tmp/aura-stage/ucode/template/themes/aura/* /usr/share/ucode/luci/template/themes/aura/
  cp -f /tmp/aura-stage/htdocs/luci-static/aura/* /www/luci-static/aura/
  cp -f /tmp/aura-stage/htdocs/luci-static/resources/menu-aura.js /www/luci-static/resources/
  cp -f /tmp/aura-stage/htdocs/luci-static/resources/view/system/aura.js /www/luci-static/resources/view/system/
  cp -f /tmp/aura-stage/root/usr/share/luci/menu.d/luci-theme-aura.json /usr/share/luci/menu.d/
  cp -f /tmp/aura-stage/root/usr/share/rpcd/acl.d/luci-theme-aura.json /usr/share/rpcd/acl.d/
  cp -f /tmp/aura-stage/root/usr/libexec/aura-updater /usr/libexec/aura-updater
  if [ ! -f /etc/config/aura ]; then
    cp -f /tmp/aura-stage/root/etc/config/aura /etc/config/aura
  fi
  tr -d " \r\n" < /tmp/aura-stage/VERSION > /usr/share/ucode/luci/template/themes/aura/version
  printf "\n" >> /usr/share/ucode/luci/template/themes/aura/version
  rm -rf /tmp/aura-stage
  chmod 0644 /usr/share/ucode/luci/template/themes/aura/* \
             /www/luci-static/aura/* \
             /www/luci-static/resources/menu-aura.js \
             /www/luci-static/resources/view/system/aura.js \
             /usr/share/luci/menu.d/luci-theme-aura.json \
             /usr/share/rpcd/acl.d/luci-theme-aura.json
  chmod 0755 /usr/libexec/aura-updater
'
tar -C "$ROOT_DIR" -czf - ucode htdocs root VERSION | run_remote "$INSTALL_CMD"

echo "[2/3] Registering Aura in UCI and reloading rpcd..."
REG_CMD="
  uci set luci.themes.Aura='/luci-static/aura'
  if [ \"$ACTIVATE\" = \"--activate\" ]; then
    uci set luci.main.mediaurlbase='/luci-static/aura'
  fi
  uci commit luci
  rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
  [ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd reload >/dev/null 2>&1 || true
"
run_remote "$REG_CMD"

echo "[3/3] Verifying updater status on router..."
run_remote "/usr/libexec/aura-updater status"
echo "Done!"
