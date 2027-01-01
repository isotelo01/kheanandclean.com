#!/bin/bash
# The server: start from the SSD every time, and put the Mint desktop back. Run it as yourself: bash server-fix.sh
[ "$(id -un)" = root ] && { echo "Run it without sudo."; exit 1; }
cat > /tmp/boot-fix.sh <<'BOOT'
# ---- 1. Start from the SSD, whichever drive the computer tries first. Only the starter at the front of the drives is changed, never files. ----
boot_fix() { local BD=${BOOTDIR:-/boot} T=/usr/lib/grub/i386-pc ok=0 bad=0 L="" d n id
  [ -d $T ] && command -v grub-install >/dev/null || { echo "BOOT FIX: this Linux has no starter of the old kind. Nothing was changed."; return 1; }
  [ -s "$BD/grub/grub.cfg" ] || { echo "BOOT FIX: the start menu wasn't found in $BD. Nothing was changed."; return 1; }
  mkdir -p /var/backups/starter
  for d in ${DISKS:-$(lsblk -dnpo NAME,TYPE,TRAN,RM | awk '$2=="disk" && $3!="usb" && $(NF)=="0" {print $1}')}; do n=$(basename $d)
    dd if=$d bs=512 count=1 2>/dev/null | grep -aq GRUB || continue   # only drives that already carry a starter
    dd if=$d of=/var/backups/starter/$n-$(date +%s).img bs=512 count=2048 2>/dev/null
    if grub-install --target=i386-pc --boot-directory="$BD" --recheck $d >/tmp/starter.log 2>&1; then ok=$((ok+1)); id=$(ls -l /dev/disk/by-id 2>/dev/null | awk -v n="$n" '$NF=="../../"n {print "/dev/disk/by-id/"$(NF-2)}' | grep -v /wwn- | head -1); L="$L${L:+, }${id:-$d}"; echo "  $(lsblk -dno SIZE,MODEL $d | xargs): starts your Linux now"; else bad=$((bad+1)); echo "  $(lsblk -dno SIZE,MODEL $d | xargs): couldn't change it"; tail -2 /tmp/starter.log; fi; done
  # updates of the starter keep all of them in step
  if [ -n "$L" ] && dpkg -s grub-pc >/dev/null 2>&1; then echo "grub-pc grub-pc/install_devices multiselect $L" | debconf-set-selections; fi
  [ $ok -gt 0 ] && [ $bad = 0 ] && echo "BOOT FIX DONE" || { echo "BOOT FIX DID NOT FINISH"; return 1; }; }
boot_fix
BOOT
echo "1 of 2: starting from the SSD"; sudo bash /tmp/boot-fix.sh
echo; read -rp "Take a picture of this, then press Enter to put the desktop back. " x < /dev/tty
echo "2 of 2: the desktop"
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
