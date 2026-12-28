#!/bin/bash
# Makes inHouseEstimator/server/big-blind.deb: the small program that keeps the Big Blind page running on the server PC (big-blind.sh).
# Only needs making again when big-blind.sh changes: everything else comes from the website.
set -e; cd "$(dirname "$0")"; D="$(mktemp -d)"; trap 'rm -rf "$D"' EXIT; chmod 755 "$D"
mkdir -p "$D/DEBIAN" "$D/opt/big-blind" "$D/usr/share/applications" "$D/etc/xdg/autostart"
install -m755 big-blind.sh "$D/opt/big-blind/big-blind.sh"; install -m644 ../inHouseEstimator/img/dino-chip.svg "$D/opt/big-blind/icon.svg"
printf '[Desktop Entry]\nType=Application\nName=Big Blind\nComment=Keeps the casinos going\nExec=/opt/big-blind/big-blind.sh\nIcon=/opt/big-blind/icon.svg\nTerminal=false\nCategories=Office;\n' > "$D/usr/share/applications/big-blind.desktop"
{ cat "$D/usr/share/applications/big-blind.desktop"; echo "X-GNOME-Autostart-enabled=true"; } > "$D/etc/xdg/autostart/big-blind.desktop"
cat > "$D/DEBIAN/control" <<C
Package: big-blind
Version: $(date -u +%Y.%m.%d.%H%M)
Architecture: all
Maintainer: Big Blind <none@localhost>
Recommends: firefox, wmctrl
Section: misc
Priority: optional
Description: Big Blind
 Keeps the casino simulation going on the server PC.
C
cat > "$D/DEBIAN/postinst" <<'C'
#!/bin/sh
[ "$1" = configure ] || exit 0
command -v systemctl >/dev/null 2>&1 || exit 0
mkdir -p /var/lib/stay-awake; : > /var/lib/stay-awake/big-blind
systemctl mask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1 || true
exit 0
C
cat > "$D/DEBIAN/prerm" <<'C'
#!/bin/sh
[ "$1" = remove ] || exit 0
command -v systemctl >/dev/null 2>&1 || exit 0
rm -f /var/lib/stay-awake/big-blind
rmdir /var/lib/stay-awake 2>/dev/null && systemctl unmask sleep.target suspend.target hibernate.target hybrid-sleep.target >/dev/null 2>&1
exit 0
C
chmod 755 "$D/DEBIAN/postinst" "$D/DEBIAN/prerm"; mkdir -p ../inHouseEstimator/server; dpkg-deb --root-owner-group -Zxz -b "$D" ../inHouseEstimator/server/big-blind.deb
