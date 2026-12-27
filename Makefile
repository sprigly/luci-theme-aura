#
# Copyright (C) 2026 sprigly
# Licensed under the Apache License, Version 2.0
#

include $(TOPDIR)/rules.mk

LUCI_TITLE:=Aura Glass Theme for LuCI (OpenWrt 25.12+)
LUCI_DEPENDS:=+luci-base +ucode
LUCI_PKGARCH:=all

PKG_NAME:=luci-theme-aura
PKG_VERSION:=1.1.1
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0
PKG_MAINTAINER:=Liam <z31689@outlook.com>

include ../../luci.mk

# call BuildPackage - OpenWrt buildroot signature
