#!/bin/sh
# One-line online installer & updater for luci-theme-aura (OpenWrt 25.12+)
# Usage:
#   uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh
#   uclient-fetch -qO- https://raw.githubusercontent.com/sprigly/luci-theme-aura/main/install.sh | sh -s -- --activate

set -eu

REPO="${AURA_REPO:-sprigly/luci-theme-aura}"
PROXY="${AURA_PROXY:-}"
ACTIVATE=0
VERSION_ARG=""

while [ "$#" -gt 0 ]; do
	case "$1" in
		--activate|-a) ACTIVATE=1 ;;
		--proxy|-p) shift; PROXY="${1:-}" ;;
		--version|-v) shift; VERSION_ARG="${1:-}" ;;
		--repo|-r) shift; REPO="${1:-$REPO}" ;;
	esac
	shift || true
done

fetch_stdout() {
	url="$1"
	if command -v curl >/dev/null 2>&1; then
		curl -fsSL --connect-timeout 10 --max-time 25 \
			-H "Accept: application/vnd.github+json" \
			-H "User-Agent: luci-theme-aura-installer" "$url"
	else
		uclient-fetch -q --timeout=20 -O - "$url"
	fi
}

download() {
	url="$1"
	dest="$2"
	if [ -n "$PROXY" ]; then
		p_url="${PROXY%/}/$url"
		rm -f "$dest"
		if command -v curl >/dev/null 2>&1; then
			curl -4 -fsSL --connect-timeout 8 --max-time 30 -o "$dest" "$p_url" && [ -s "$dest" ] && return 0
		else
			uclient-fetch -q --timeout=30 -O "$dest" "$p_url" && [ -s "$dest" ] && return 0
		fi
	fi
	for prefix in "" "https://gh-proxy.org/" "https://gh-proxy.com/" "https://ghproxy.net/"; do
		if [ -n "$prefix" ]; then
			try_url="${prefix%/}/$url"
			to=25
		else
			try_url="$url"
			to=12
		fi
		rm -f "$dest"
		if command -v curl >/dev/null 2>&1; then
			curl -4 -fsSL --connect-timeout 7 --max-time "$to" -o "$dest" "$try_url" && [ -s "$dest" ] && return 0
		else
			uclient-fetch -q --timeout="$to" -O "$dest" "$try_url" && [ -s "$dest" ] && return 0
		fi
	done
	return 1
}

if [ ! -d /usr/share/ucode/luci/template/themes ]; then
	echo "Error: OpenWrt 25.12+ ucode LuCI directory not found (/usr/share/ucode/luci/template/themes)." >&2
	exit 1
fi

WORK="/tmp/aura-install-$$"
mkdir -p "$WORK/extract"
trap 'rm -rf "$WORK"' EXIT

TAG="$VERSION_ARG"
if [ -z "$TAG" ]; then
	echo "[1/4] Fetching latest release from GitHub ($REPO)..."
	API_JSON="$(fetch_stdout "https://api.github.com/repos/$REPO/releases/latest" 2>/dev/null || true)"
	TAG="$(printf '%s' "$API_JSON" | sed -n 's/.*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n 1)"
fi

if [ -n "$TAG" ]; then
	VER="${TAG#v}"
	TAR_NAME="luci-theme-aura-${TAG}.tar.gz"
	TAR_URL="https://github.com/${REPO}/releases/download/${TAG}/${TAR_NAME}"
	SUM_URL="https://github.com/${REPO}/releases/download/${TAG}/SHA256SUMS"
	echo "[2/4] Downloading release ${TAG}..."
	if ! download "$TAR_URL" "$WORK/pkg.tar.gz"; then
		echo "Release tarball unavailable, falling back to main branch archive..."
		TAR_URL="https://github.com/${REPO}/archive/refs/heads/main.tar.gz"
		SUM_URL=""
		download "$TAR_URL" "$WORK/pkg.tar.gz"
	fi
else
	VER="1.0.0"
	TAR_URL="https://github.com/${REPO}/archive/refs/heads/main.tar.gz"
	SUM_URL=""
	echo "[2/4] Downloading from main branch ($REPO)..."
	download "$TAR_URL" "$WORK/pkg.tar.gz"
fi

if [ -n "${SUM_URL:-}" ] && command -v sha256sum >/dev/null 2>&1; then
	if download "$SUM_URL" "$WORK/SHA256SUMS" 2>/dev/null; then
		EXPECTED="$(awk -v f="$TAR_NAME" '$2==f || $2=="*"f {print tolower($1); exit}' "$WORK/SHA256SUMS")"
		ACTUAL="$(sha256sum "$WORK/pkg.tar.gz" | awk '{print tolower($1)}')"
		if [ -n "$EXPECTED" ] && [ "$EXPECTED" != "$ACTUAL" ]; then
			echo "Error: SHA256 checksum mismatch! Expected $EXPECTED, got $ACTUAL" >&2
			exit 1
		fi
		echo "      SHA256 verified OK."
	fi
fi

echo "[3/4] Installing Aura theme files (custom bg.* wallpaper will be preserved)..."
tar -C "$WORK/extract" -xzf "$WORK/pkg.tar.gz"

SRC="$WORK/extract"
if [ ! -f "$SRC/ucode/template/themes/aura/header.ut" ]; then
	FOUND="$(find "$SRC" -maxdepth 7 -name header.ut 2>/dev/null | head -n 1)"
	SRC="${FOUND%/ucode/template/themes/aura/header.ut}"
fi

if [ ! -f "$SRC/ucode/template/themes/aura/header.ut" ] || [ ! -f "$SRC/htdocs/luci-static/aura/cascade.css" ]; then
	echo "Error: Invalid Aura package layout." >&2
	exit 1
fi

mkdir -p /usr/share/ucode/luci/template/themes/aura \
         /www/luci-static/aura \
         /www/luci-static/resources/view/system \
         /usr/share/luci/menu.d \
         /usr/share/rpcd/acl.d \
         /usr/libexec \
         /etc/config

cp -f "$SRC"/ucode/template/themes/aura/* /usr/share/ucode/luci/template/themes/aura/
cp -f "$SRC"/htdocs/luci-static/aura/* /www/luci-static/aura/
cp -f "$SRC"/htdocs/luci-static/resources/menu-aura.js /www/luci-static/resources/
cp -f "$SRC"/htdocs/luci-static/resources/view/system/aura.js /www/luci-static/resources/view/system/
cp -f "$SRC"/root/usr/share/luci/menu.d/luci-theme-aura.json /usr/share/luci/menu.d/
cp -f "$SRC"/root/usr/share/rpcd/acl.d/luci-theme-aura.json /usr/share/rpcd/acl.d/
cp -f "$SRC"/root/usr/libexec/aura-updater /usr/libexec/aura-updater
if [ ! -f /etc/config/aura ] && [ -f "$SRC/root/etc/config/aura" ]; then
	cp -f "$SRC/root/etc/config/aura" /etc/config/aura
fi

if [ -f "$SRC/VERSION" ]; then
	VER="$(tr -d ' \r\n' < "$SRC/VERSION")"
fi
printf '%s\n' "$VER" > /usr/share/ucode/luci/template/themes/aura/version

chmod 0644 /usr/share/ucode/luci/template/themes/aura/* \
           /www/luci-static/aura/* \
           /www/luci-static/resources/menu-aura.js \
           /www/luci-static/resources/view/system/aura.js \
           /usr/share/luci/menu.d/luci-theme-aura.json \
           /usr/share/rpcd/acl.d/luci-theme-aura.json
chmod 0755 /usr/libexec/aura-updater

echo "[4/4] Registering theme in UCI and refreshing LuCI cache..."
uci set luci.themes.Aura='/luci-static/aura'
if [ "$ACTIVATE" = "1" ]; then
	uci set luci.main.mediaurlbase='/luci-static/aura'
fi
uci commit luci

rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd reload >/dev/null 2>&1 || true

echo "luci-theme-aura v${VER} installed successfully!"
echo "Open LuCI -> System -> Aura Theme to check for future online updates."
