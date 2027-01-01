#!/bin/bash
# Puts the Mint desktop back (bar, menu, theme, wallpaper) and keeps the remote desktop from changing it again. Old settings are kept.
# Run it as yourself:  bash desk.sh      Nothing is deleted.
U=$(id -un); [ "$U" = root ] && { echo "Run it without sudo."; exit 1; }
DIRS=""; for p in $(pgrep -u "$U" -x xfce4-session); do E=$(tr '\0' '\n' < /proc/$p/environ 2>/dev/null); echo "$E" | grep -q '^CHROME_REMOTE_DESKTOP' && continue; D=$(echo "$E" | sed -n 's/^XDG_CONFIG_DIRS=//p'); [ -n "$D" ] && DIRS=$D; done
[ -n "$DIRS" ] || DIRS=/etc/xdg/xdg-xfce:/etc/xdg
F=""; IFS=: read -ra A <<< "$DIRS"; for d in "${A[@]}" /etc/skel/.config; do [ "${d%/}" = /etc/xdg ] && continue; for f in xfce4/xfconf/xfce-perchannel-xml/xfce4-panel.xml xfce4/panel/default.xml; do [ -z "$F" ] && [ -f "$d/$f" ] && F="$d/$f"; done; done
echo "Mint's own layout: ${F:-not found}"; [ -n "$F" ] || { echo "STOPPED. Nothing was changed. Looked in: $DIRS"; ls -d /etc/xdg/*; exit 1; }
T=$(mktemp); cat > "$T" <<X
set -u
systemctl stop chrome-remote-desktop@$U; systemctl stop lightdm; sleep 2; pkill -u $U -x xfconfd; sleep 1
C=/home/$U/.config/xfce4; B=/home/$U/old-desktop-settings-\$(date +%Y%m%d-%H%M%S); mkdir -p "\$B"
[ -d \$C/panel ] && mv \$C/panel "\$B/"
for n in xfce4-panel xsettings xfwm4 xfce4-desktop; do f=\$C/xfconf/xfce-perchannel-xml/\$n.xml; [ -f \$f ] && mv \$f "\$B/"; done
if [ -d /etc/skel/.config/xfce4 ]; then cp -rn /etc/skel/.config/xfce4/. \$C/; chown -R $U: \$C; fi
S=/etc/chrome-remote-desktop-session; if [ -f \$S ]; then cp \$S "\$B/"; printf '%s\n' 'unset SESSION_MANAGER DBUS_SESSION_BUS_ADDRESS' 'export DESKTOP_SESSION=xfce XDG_CURRENT_DESKTOP=XFCE XDG_CONFIG_DIRS=$DIRS XDG_DATA_DIRS=/usr/share/xfce4:/usr/share/xfce:/usr/local/share:/usr/share' 'exec dbus-run-session -- /usr/bin/xfce4-session' > \$S; fi
chown -R $U: "\$B"; systemctl start lightdm; sleep 3; systemctl start chrome-remote-desktop@$U
X
sudo cp "$T" /var/tmp/desk-fix.sh && rm -f "$T" && echo "The screen goes black for a few seconds, then you log in again." && sleep 4 && sudo systemd-run --collect --unit=desk-fix-$$ /bin/bash /var/tmp/desk-fix.sh
